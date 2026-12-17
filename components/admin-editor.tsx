"use client";
import {useActionState} from "react";
import {LockKeyhole} from "lucide-react";
import {login} from "@/app/admin/actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <section className="login-card">
      <LockKeyhole size={32} />
      <h1>ورود به مدیریت</h1>
      <p>رمز عبور مدیریت را وارد کنید.</p>
      <form action={action}>
        <label>
          رمز عبور
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <p className="notice" role="alert">
          {error}
        </p>
        <button className="button navy" disabled={pending}>
          {pending ? "در حال ورود..." : "ورود"}
        </button>
      </form>
    </section>
  );
}
