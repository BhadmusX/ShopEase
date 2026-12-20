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
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        try{
            setLoading(true);
        e.preventDefault();
        const payload = {email, password, name};

        const response = await fetch(`${API_URL}/signup`,{
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {'Content-Type': 'application/json'},
            credentials: 'include'
        });

        if(!response.ok){
            const apiError = await createApiErrorFromResponse(response);
            setError(apiError.message);
            return;
        }

        const data = await response.json();
        setError(null);
        setData(data);

        navigate('/signin', {replace: true});
    }catch(err){
        setError(err.message);
    }finally{
        setLoading(false);
    }
    }

    return(
        <div className={styles.container}>
            <div className={styles.authContainer}>
            <div className={styles.navbar}>
                <AuthNavbar backTo={"/signin"} backToLabel={'Login'}/>
            </div>

            <div className={styles.main}>
                <div className={styles.textContainer}>
                   <h1 className={styles.text}>Create an account</h1> 
                   <p className={styles.p}>Join ShopEase for curated modern essentials.</p>
                </div>
                <SignUpForm data={data} email={email} password={password} name={name} setEmail={setEmail} setPassword={setPassword} loading={loading} setName={setName} handleSubmit={handleSubmit} error={error}/>
            </div>

            <div>
                 <Footer/>
            </div>
            </div>

              <div className={styles.imageWrapper}>
                    <img src={imageWrapper} alt="BackgroundImage" />
                    <div className={styles.imgTopBadge}>
                        <span className={styles.topBadge}></span>
                        <h1>The ShopEase Community</h1></div>
                </div>            
        </div>  
    )
}