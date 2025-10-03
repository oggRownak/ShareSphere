document.getElementById("contactForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !email || !subject || !message) {
    alert("Please fill in all fields.");
    return;
  }

  const entry = {
    name,
    email,
    subject,
    message,
    date: new Date().toLocaleString()
  };

  let messages = JSON.parse(localStorage.getItem("contactMessages")) || [];
  messages.push(entry);
  localStorage.setItem("contactMessages", JSON.stringify(messages));

  alert("Thank you! Your message has been sent.");
  this.reset();
});
