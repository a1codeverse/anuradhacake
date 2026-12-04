(() => {
  const API="https://anuradhacake.agrawalanuj1a.workers.dev";
  const KEY="anuradha-owner-session-v1";
  const $=selector=>document.querySelector(selector);
  const form=$("#cloudOwnerLoginForm");if(!form)return;
  const message=$("#cloudOwnerLoginMessage"),button=$("#cloudOwnerLoginButton"),label=$("#cloudOrdersConnection");
  const token=()=>{try{return sessionStorage.getItem(KEY)||"";}catch{return "";}};
  function status(signedIn){
    $("#cloudOwnerLoginPanel").hidden=signedIn;
    label.textContent=signedIn?"OWNER ACCESS ACTIVE":"OWNER LOGIN REQUIRED";
    label.classList.toggle("is-connected",signedIn);
    window.dispatchEvent(new CustomEvent("owner:auth-changed",{detail:{signedIn}}));
  }
  form.addEventListener("submit",async event=>{
    event.preventDefault();button.disabled=true;button.textContent="Signing in…";
    message.textContent="Checking owner access…";message.classList.remove("is-error");
    try{
      const response=await fetch(API+"/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:$("#cloudOwnerPassword").value})});
      let data={};try{data=await response.json();}catch{}
      if(!response.ok||!data.ok||!data.token)throw new Error(data.error||"Could not sign in.");
      sessionStorage.setItem(KEY,data.token);$("#cloudOwnerPassword").value="";
      message.textContent="Signed in. Website manager is ready.";status(true);
    }catch(error){message.textContent=error.message||"Sign in failed.";message.classList.add("is-error");}
    finally{button.disabled=false;button.textContent="Open website manager ↗";}
  });
  if(token())status(true);else status(false);
})();