import styles from '../signUpForm/signUpForm.module.css'
import { Link } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
export default function SignUpForm({data, error, handleSubmit, password, email, name, setName, setEmail, setPassword, loading, fieldErrors, setFieldErrors, setError}){
    const [showPassword, setShowPassword] = useState(false);
    return(
             <div className={styles.formContainer}>
            <p>{data}</p>
            {error && <p className={styles.fieldError} role="alert">{error}</p>}

            <form noValidate onSubmit={(e) => handleSubmit(e)}>
                <div className={styles.labelContainer}>
                     <label htmlFor="name">
                    Full name
                    <input type="text"
                    id="name"
                    value={name}
                    placeholder='Jane Doe'
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? "signup-name-error" : undefined}
                    onChange={(e) => {
                        setName(e.target.value);
                        setFieldErrors(prev => ({...prev, name: ''}));
                        setError('');
                    }} />
                    {fieldErrors.name && <span className={styles.fieldError} id="signup-name-error">{fieldErrors.name}</span>}
                </label>

                <label htmlFor="email">
                    Email
                    <input type="email"
                    id="email"
                    value={email}
                    placeholder='name@example.com'
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setFieldErrors(prev => ({...prev, email: ''}));
                        setError('');
                    }} />
                    {fieldErrors.email && <span className={styles.fieldError} id="signup-email-error">{fieldErrors.email}</span>}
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
                    aria-describedby={fieldErrors.password ? "signup-password-error" : undefined}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setFieldErrors(prev => ({...prev, password: ''}));
                        setError('');
                    }} />
                    <button type="button" onClick={() => setShowPassword(prev => !prev)}>{showPassword ? <Eye size={20}/> : <EyeOff size={20}/>}</button>
                    </div>
                    {fieldErrors.password && <span className={styles.fieldError} id="signup-password-error">{fieldErrors.password}</span>}
                </label>

                <div>
                    <button type="submit" className={styles.createbtn} disabled={loading}>{loading ? "Creating Account": "Create Account"}</button>
                </div>
                </div>
            </form>

            <div className={styles.signinDiv}>
               <p className={styles.signinText}>Already have an account? </p><Link to='/signin' className={styles.signin}>Sign in</Link>
            </div>
        </div>
    )
}