import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import useAuth from "../../hooks/useAuth";
import SignInForm from "../../components/signInForm/signInForm";
import AuthNavbar from "../../components/AuthNavbar/navbar";
import { Footer } from "../../components/footer/footer";
import styles from '../signinPage/signinPage.module.css'
import toast from "react-hot-toast";
import {createApiErrorFromResponse} from "../../utils/apiError";
import imageWrapper from "../../assert/ImageWrapper.jpg";
import { Sparkle } from "lucide-react";
const API_URL = import.meta.env.VITE_API_URL;
export default function SignInPage(){

    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [lockout, setLockout] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [formError, setFormError] = useState('');
    const navigate = useNavigate();
    const {setUser} = useAuth();

    useEffect(() => {
        if(!lockout?.retryUntil) return;

        const updateCountdown = () => {
            const remainingSeconds = Math.max(
                0,
                Math.ceil((lockout.retryUntil - Date.now()) / 1000)
            );

            if(remainingSeconds === 0){
                setLockout(null);
                return;
            }

            setLockout(prev => prev ? {...prev, remainingSeconds} : prev);
        };

        updateCountdown();
        const timer = window.setInterval(updateCountdown, 1000);
        return () => window.clearInterval(timer);
    }, [lockout?.retryUntil]);

    const handleSubmit = async(e) => {
        e.preventDefault();
        const nextErrors = {};
        if(!email.trim()){
            nextErrors.email = "Enter your email.";
        }else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
            nextErrors.email = "Enter a valid email address.";
        }
        if(!password){
            nextErrors.password = "Enter your password.";
        }
        setFieldErrors(nextErrors);
        setFormError('');
        if(Object.keys(nextErrors).length > 0) return;

        try{
            setLoading(true);

        const payload = {email, password}
        const response = await fetch(`${API_URL}/signin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'Application/json',
            },
            body: JSON.stringify(payload),
            credentials: 'include',
        })

        if(!response.ok){
            const apiError = await createApiErrorFromResponse(response, "Error while signing in");
            if(apiError.status === 429 &&
                (apiError.code === "TOO_MANY_REQUESTS" || apiError.code === "LOGIN_LOCKED")){
                const retrySeconds = apiError.retryAfter || 1;
                const retryUntil = Date.now() + (retrySeconds * 1000);
                setLockout({
                    scope: apiError.code,
                    retryUntil,
                    retryTimestamp: new Date(retryUntil).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit"
                    }),
                    remainingSeconds: retrySeconds
                });
            }
            throw apiError;
        }

        const data = await response.json();
        setUser(data.data);
        toast.success(data.message);

        navigate('/', {replace: true});
        }catch(err){
            if(err.code === "INVALID_CREDENTIALS"){
                setFormError("Email or password is incorrect. Check your details and try again.");
            }else if(err.code === "TOO_MANY_REQUESTS" || err.code === "LOGIN_LOCKED"){
                setFormError("Too many attempts. Try again when the timer ends.");
            }else{
                setFormError("Could not sign in. Check your connection and try again.");
            }
            setUser(null); 
        }finally{
            setLoading(false);
        }
    }

    return(
         <div className={`${styles.container} customerScope`}>
            <div className={styles.authContainer}>
                 <div><AuthNavbar backTo={"/signup"} backToLabel={"SignUp"}/></div>

            <div className={styles.main}>
                    <div className={styles.textContainer}>
                       <h1 className={`${styles.text} customerHeading`}>Welcome back</h1> 
                        <p className={styles.p}>Please enter your details to sign in.</p>
                    </div>

                <SignInForm
                    email={email}
                    password={password}
                    setEmail={setEmail}
                    setPassword={setPassword}
                    loading={loading}
                    handleSubmit={handleSubmit}
                    lockout={lockout}
                    fieldErrors={fieldErrors}
                    formError={formError}
                    setFieldErrors={setFieldErrors}
                    setFormError={setFormError}
                />
                </div>


            <div>
                <Footer/>
            </div>
            </div>

              <div className={styles.imageWrapper}>
                    <img src={imageWrapper} alt="BackgroundImage" />
                    <div className={styles.imgTopBadge}>
                        <span className={styles.topBadge}></span>
                        <p>Autumn / Winter Edition</p></div>
                    <div className={styles.imgBottomBadge}>
                        <p> <Sparkle size={20}/> THE EDITORIAL STANDARD</p>
                        <p>"Curated everyday essentials for modern living"</p>
                        </div>
                </div>
        </div>
    )
}
