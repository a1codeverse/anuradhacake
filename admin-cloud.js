(() => {
  const API="https://anuradhacake.agrawalanuj1a.workers.dev";
  const KEY="anuradha-owner-session-v1";
  const $=selector=>document.querySelector(selector);
  const form=$("#cloudOwnerLoginForm");
  if(!form)return;
  const panel=$("#cloudOwnerLoginPanel");
  const message=$("#cloudOwnerLoginMessage");
  const button=$("#cloudOwnerLoginButton");
  const label=$("#cloudOrdersConnection");
  const token=()=>{try{return sessionStorage.getItem(KEY)||"";}catch{return "";}};

  function status(signedIn){
    document.body.classList.toggle("admin-authenticated",signedIn);
    document.body.classList.toggle("admin-locked",!signedIn);
    if(panel)panel.hidden=signedIn;
    if(label){
      label.textContent=signedIn?"PRIVATE SESSION ACTIVE":"";
      label.classList.toggle("is-connected",signedIn);
    }
    window.dispatchEvent(new CustomEvent("owner:auth-changed",{detail:{signedIn}}));
  }

  form.addEventListener("submit",async event=>{
    event.preventDefault();
    button.disabled=true;
    button.textContent="Checking…";
    message.textContent="";
    message.classList.remove("is-error");
    try{
      const response=await fetch(API+"/api/admin/login",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({password:$("#cloudOwnerPassword").value})
      });
      let data={};
      try{data=await response.json();}catch{}
      if(!response.ok||!data.ok||!data.token)throw new Error(data.error||"Password could not be verified.");
      sessionStorage.setItem(KEY,data.token);
      $("#cloudOwnerPassword").value="";
      status(true);
    }catch(error){
      message.textContent=error.message||"Sign in failed.";
      message.classList.add("is-error");
    }finally{
      button.disabled=false;
      button.textContent="Continue";
    }
  });

  const logout=$("#cloudOwnerLogout");
  if(logout){
    logout.addEventListener("click",()=>{
      try{sessionStorage.removeItem(KEY);}catch{}
      status(false);
      message.textContent="";
      $("#cloudOwnerPassword").value="";
    });
  }

  status(!!token());
})();