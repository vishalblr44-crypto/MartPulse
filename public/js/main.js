document.addEventListener("DOMContentLoaded",()=>{document.querySelectorAll("[data-toggle-password]").forEach(b=>b.addEventListener("click",()=>{const i=document.getElementById(b.dataset.togglePassword);if(!i)return;const show=i.type==="password";i.type=show?"text":"password";b.textContent=show?"Hide":"Show"}))});

document.addEventListener("DOMContentLoaded", () => {
  const toggleLamp = (button) => {
    const isOn = document.body.classList.toggle("lamp-on");
    document.querySelectorAll(".theme-toggle").forEach((control) => {
      control.setAttribute("aria-pressed", String(isOn));
      const icon = control.querySelector(".toggle-icon");
      if (icon) icon.textContent = isOn ? "☀" : "☼";
    });
    if (button) button.setAttribute("aria-pressed", String(isOn));
  };
  document.querySelectorAll(".theme-toggle, .lamp-pull").forEach((button) => {
    button.addEventListener("click", () => toggleLamp(button));
  });
});
