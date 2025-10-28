import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../../src/firebaseConfig";
import { sendPasswordResetEmail } from "firebase/auth";
import Button from "../../components/shared/Button";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    try {
      await sendPasswordResetEmail(auth, email);
      alert("Password reset link has been sent to your email.");
      navigate("/login");
    } catch (error: any) {
      alert(error.message);
    }
  };
  

  return (
    <div className="reset-page">
      <div className="reset-card">
        <h1>Reset Password</h1>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Enter your email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <Button type="submit" variant="primary" size="full-width">
            Send Reset Link
          </Button>
        </form>

        <div className="reset-links">
          <p>
            Remembered your password? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}


