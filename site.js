const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const menu = $('.menu'), nav = $('#nav');
function setMenu(value) {
  nav.classList.toggle('open',value);
  menu.setAttribute('aria-expanded',String(value));
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key==='Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
function showCase(id) {
  all('[data-case]').forEach(button => {
    const show = button.dataset.case === id;
    button.setAttribute('aria-pressed',String(show));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !show;
  });
}
all('[data-case]').forEach(button => button.onclick=()=>showCase(button.dataset.case));
all('[data-show]').forEach(link => link.onclick=()=>showCase(link.dataset.show));

const modal = $('dialog'), reason = $('#reason'), message = $('#message');
const email = $('#contact .email').textContent;
let topic='', initial='', notes = new Map();
const subject = () => reason.value + (topic ? ' | '+topic : '');
function suggestion() {
  const text = {
    'Job opportunity': 'I’d like to speak with you about a role on our team.\n\nOrganisation: \nRole and responsibilities: \nLocation or remote: \nCould we arrange an introductory call?',
    'Project enquiry': 'I’d like to discuss a project'+(topic?' on '+topic:'')+'.\n\nOrganisation: \nWhat we need: \nTimeline: ',
    'Speaking invitation': 'I’d like to invite you to speak'+(topic?' about '+topic:'')+'.\n\nEvent and audience: \nDate and time zone: \nLocation or online: ',
    'Workshop request': 'Would you lead a workshop'+(topic?' on '+topic:'')+' for our group?\n\nParticipants: \nPreferred date: \nLocation or online: ',
    'Research collaboration': 'I’d like to work with you'+(topic?' on '+topic:'')+'.\n\nThe question we’re investigating: \nHow we could work together: ',
    'Legal consultation': 'I’d like to arrange an initial consultation. Could you let me know your availability and fees?\n\nGeneral area of law: \nPreferred times: ',
    'Media enquiry': 'I’d like to interview you for a story.\n\nPublication: \nTopic: \nDeadline and time zone: ',
    'Academic enquiry': 'I’m interested in your studies at IIT. I wanted to ask ',
    'Paper request': topic?'Could you share a copy of “'+topic+'” or point me to where I can read it?':'Could you share a copy of the following paper?\n\nTitle: ',
    'CV request': 'Could you send me your current CV?\n\nI’m reaching out because ',
    'General enquiry':''
  };
  return 'Hi Priya,\n\n'+text[reason.value];
}
function updateDraft() {
  $('#draft').href = 'mailto:'+email+'?subject='+encodeURIComponent(subject())+'&body='+encodeURIComponent(message.value);
}
function loadNote(){
  message.value=notes.get(subject()) ?? suggestion();
  updateDraft();
}
reason.onchange = () => {
  topic=reason.value===initial ? modal.dataset.topic : '';
  loadNote();
};
message.oninput=()=>{ notes.set(subject(),message.value);updateDraft(); };
all('[data-enquiry]').forEach(link => link.onclick = event => {
  if (!modal.showModal || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  initial=reason.value=link.dataset.enquiry;
  topic=modal.dataset.topic=link.dataset.topic;
  loadNote();
  modal.showModal();
  message.focus({preventScroll:true});
  message.setSelectionRange(message.value.length,message.value.length);
});
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
  if (e.target!==modal) return;
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
});
all('[data-copy]').forEach(button=>{
  const label=button.textContent;
  button.setAttribute('aria-live','polite');
  button.onclick=async()=>{
    const body=button.dataset.copy==='message';
    try {
      await navigator.clipboard.writeText(body? message.value:email);
      button.textContent='Copied!';
    } catch {
      if(body){message.focus();message.select()}
      else{
        const range=document.createRange();
        range.selectNodeContents(button.closest('dialog,section').querySelector('.email'));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
      }
      button.textContent='Selected for copying';
    }
    setTimeout(()=>button.textContent=label,2200);
  };
});
const gallery=all('.zoom'),viewer=$('.viewer');
let currentPhoto=0;
function displayPhoto(i){
  currentPhoto=(i+gallery.length)%gallery.length;
  const btn=gallery[currentPhoto],photo=btn.querySelector('img');
  $('.viewer img').src=photo.src;
  $('.viewer img').alt=photo.alt;
  $('.viewer span').textContent=btn.nextElementSibling.textContent;
}
gallery.forEach((btn,i)=>btn.onclick=()=>{displayPhoto(i);viewer.showModal()});
$('.viewer .close').onclick=()=>viewer.close();
$('.viewer .flex button:first-child').onclick=()=>displayPhoto(currentPhoto-1);
$('.viewer .flex button:last-child').onclick=()=>displayPhoto(currentPhoto+1);
viewer.onkeydown=e=>{
  if(e.key==='ArrowRight')displayPhoto(currentPhoto+1);
  if(e.key==='ArrowLeft')displayPhoto(currentPhoto-1);
};
