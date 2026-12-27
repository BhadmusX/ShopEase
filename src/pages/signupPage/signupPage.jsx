import { useState } from "react";
import { useNavigate } from "react-router";
import AuthNavbar from "../../components/AuthNavbar/navbar";
import SignUpForm from "../../components/signUpForm/signUpForm";
import { Footer } from "../../components/footer/footer";
import styles from '../signupPage/signupPage.module.css';
import imageWrapper from "../../assert/ImageWrapper.jpg";
import {createApiErrorFromResponse} from "../../utils/apiError";

const API_URL = import.meta.env.VITE_API_URL;

export default function SignUpPage(){
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const nextErrors = {};
        if(!name.trim()){
            nextErrors.name = "Enter your full name.";
        }
        if(!email.trim()){
            nextErrors.email = "Enter your email.";
        }else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
            nextErrors.email = "Enter a valid email address.";
        }
        if(!password){
            nextErrors.password = "Enter your password.";
        }
        setFieldErrors(nextErrors);
        setError('');
        if(Object.keys(nextErrors).length > 0) return;

        try{
            setLoading(true);
        const payload = {email, password, name};

        const response = await fetch(`${API_URL}/signup`,{
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {'Content-Type': 'application/json'},
            credentials: 'include'
        });

        if(!response.ok){
            const apiError = await createApiErrorFromResponse(response);
            setError(apiError.code === "NETWORK_ERROR"
                ? "Could not create your account. Check your connection and try again."
                : "Could not create your account. Check your details and try again.");
            return;
        }

        const data = await response.json();
        setError(null);
        setData(data);

        navigate('/signin', {replace: true});
    }catch(err){
        setError("Could not create your account. Check your connection and try again.");
    }finally{
        setLoading(false);
    }
    }

    return(
        <div className={`${styles.container} customerScope`}>
            <div className={styles.authContainer}>
            <div className={styles.navbar}>
                <AuthNavbar backTo={"/signin"} backToLabel={'Login'}/>
            </div>

            <div className={styles.main}>
                <div className={styles.textContainer}>
                   <h1 className={`${styles.text} customerHeading`}>Create an account</h1> 
                   <p className={styles.p}>Join ShopEase for curated modern essentials.</p>
                </div>
                <SignUpForm data={data} email={email} password={password} name={name} setEmail={setEmail} setPassword={setPassword} loading={loading} setName={setName} handleSubmit={handleSubmit} error={error} fieldErrors={fieldErrors} setFieldErrors={setFieldErrors} setError={setError}/>
            </div>

            <div>
                 <Footer/>
            </div>
            </div>

              <div className={styles.imageWrapper}>
                    <img src={imageWrapper} alt="BackgroundImage" />
                    <div className={styles.imgTopBadge}>
                        <span className={styles.topBadge}></span>
                        <p>The ShopEase Community</p></div>
                </div>            
        </div>  
    )
}