import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../../src/firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import Button from "../../components/shared/Button"; 

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);

  // Clear fields when component mounts and force browser to not cache
  useEffect(() => {
    // Clear state
    setEmail("");
    setPassword("");
    
    // Clear browser cache for this form
    if (formRef.current) {
      formRef.current.reset();
    }
    
    // Additional browser cache clearing
    const inputs = document.querySelectorAll('input[type="email"], input[type="password"]');
    inputs.forEach((input: any) => {
      input.value = '';
      input.autocomplete = 'new-password'; // Force browser to not remember
    });
  }, []);

  const clearForm = () => {
    setEmail("");
    setPassword("");
    
    // Force clear the actual DOM inputs
    const emailInput = document.getElementById('email') as HTMLInputElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    
    if (emailInput) emailInput.value = '';
    if (passwordInput) passwordInput.value = '';
    
    // Reset the form
    if (formRef.current) {
      formRef.current.reset();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log("User logged in:", userCredential.user);
  
      // Clear form on success
      clearForm();
      
      navigate("/dashboard");
    } catch (error: any) {
      // Clear form on error as well
      clearForm();
      alert(error.message);
    }
  };

  // Clear form when user navigates away
  useEffect(() => {
    return () => {
      clearForm();
    };
  }, []);
  
  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Welcome Back</h1>

        <form ref={formRef} onSubmit={handleSubmit} autoComplete="off">
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="new-email"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              data-lpignore="true" // LastPass ignore
              data-form-type="other" // Prevent browser recognition
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              required
              autoComplete="new-password"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              data-lpignore="true" // LastPass ignore
              data-form-type="other" // Prevent browser recognition
            />
          </div>

          <Button type="submit" variant="primary" size="full-width">
            Log In
          </Button>
          

        </form>

        <div className="login-links">
          <p>
            Don't have an account? <Link to="/signup">Sign Up</Link>
          </p>
          <p>
            <Link to="/reset-password">Forgot Password?</Link>
          </p>
        </div>
      </div>
    </div>
  );
}