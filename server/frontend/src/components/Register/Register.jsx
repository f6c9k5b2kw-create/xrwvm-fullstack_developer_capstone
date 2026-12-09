import { useState } from "react";

const fields = [
  ["username", "Username", "text", "username"],
  ["first_name", "First Name", "text", "given-name"],
  ["last_name", "Last Name", "text", "family-name"],
  ["email", "Email", "email", "email"],
  ["password", "Password", "password", "new-password"],
];

export default function Register() {
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSubmitting(true);
    setStatus("");
    try {
      const session = await fetch("/djangoapp/session", { credentials: "same-origin" });
      if (!session.ok) throw new Error("Could not initialize your session.");
      const csrf = document.cookie.split("; ").find((part) => part.startsWith("csrftoken="))?.split("=")[1];
      if (!csrf) throw new Error("Could not initialize your session.");
      const response = await fetch("/djangoapp/register", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRFToken": csrf },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Registration failed.");
      form.reset();
      setStatus("Account created. You can now sign in.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container py-4">
      <h1>Sign up</h1>
      <form onSubmit={submit}>
        {fields.map(([name, label, type, autoComplete]) => (
          <div className="mb-3" key={name}>
            <label className="form-label" htmlFor={name}>{label}</label>
            <input className="form-control" id={name} name={name} type={type} autoComplete={autoComplete} required />
          </div>
        ))}
        <button className="btn btn-primary" type="submit" disabled={submitting}>Register</button>
        <p role="status">{status}</p>
      </form>
    </main>
  );
}
