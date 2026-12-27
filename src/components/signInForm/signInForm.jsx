import styles from '../signInForm/signInForm.module.css'
import { Link } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
export default function SignInForm({
    handleSubmit,
    password,
    email,
    setEmail,
    setPassword,
    loading,
    lockout,
    fieldErrors,
    formError,
    setFieldErrors,
    setFormError
}){
    const [showPassword, setShowPassword] = useState(false);
    const isLocked = Boolean(lockout?.remainingSeconds);
    return(
             <div className={styles.formContainer}>
            <form noValidate onSubmit={(e) => handleSubmit(e)}>
                <div className={styles.labelContainer}>

                <label htmlFor="email">
                    Email
                    <input type="email"
                    id="email"
                    value={email}
                    placeholder='name@example.com'
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? "signin-email-error" : undefined}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setFieldErrors(prev => ({...prev, email: ''}));
                        setFormError('');
                    }} />
                    {fieldErrors.email && <span className={styles.fieldError} id="signin-email-error">{fieldErrors.email}</span>}
                </label>

                <label htmlFor="password">
                    Password
                    <div className={styles.passwordContainer}>
                         <input 
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    placeholder='Password'
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? "signin-password-error" : undefined}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setFieldErrors(prev => ({...prev, password: ''}));
                        setFormError('');
                    }} />
                    <button type="button" onClick={() => setShowPassword(prev => !prev)}>{showPassword ? <Eye size={20}/> : <EyeOff size={20}/>}</button>
                    </div>
                    {fieldErrors.password && <span className={styles.fieldError} id="signin-password-error">{fieldErrors.password}</span>}
                </label>
                <Link className={styles.forgotPassword} to="/forgotpassword">Forgot password?</Link>

                <div>
                    {lockout && (
                        <div className={styles.lockoutMessage} role="alert">
                            Too many attempts. Try again in {lockout.remainingSeconds}s.
                        </div>
                    )}
                    {formError && !lockout && <p className={styles.fieldError} role="alert">{formError}</p>}
                    <button type="submit" className={styles.signinbtn} disabled={loading || isLocked}>
                        {loading
                            ? "Signing In"
                            : isLocked
                                ? `Retry in ${lockout.remainingSeconds}s`
                                : "Sign In"}
                    </button>
                </div>
                </div>
            </form>

            <div className={styles.signUpDiv}>
               <p className={styles.signUpText}>Don't have an account? </p><Link to='/signup' className={styles.signUp}>Sign Up</Link>
            </div>
        </div>
    )
}