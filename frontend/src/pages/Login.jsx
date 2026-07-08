import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import API from "../api/axios";
import "../styles/auth.css";

export default function Login() {

    const [form,setForm]=useState({
        email:"",
        password:""
    });

    const navigate=useNavigate();

    const handleSubmit=async(e)=>{

        e.preventDefault();

        try{

            const {data}=await API.post("/auth/login",form);

            localStorage.setItem("token",data.token);

            navigate("/dashboard");

        }

        catch(err){

            alert(err.response?.data?.message || "Login failed");

        }

    };

    return(

        <div className="auth-page">

            <div className="auth-card">

                <div className="logo">

                    <BookOpen size={34}/>

                </div>

                <h1 className="auth-title">
                    Smart AI Notes
                </h1>

                <p className="auth-subtitle">

                    Learn Smarter with AI

                </p>

                <form onSubmit={handleSubmit}>

                    <div className="input-group">

                        <label>Email</label>

                        <input
                        type="email"
                        className="input"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={(e)=>setForm({...form,email:e.target.value})}
                        required
                        />

                    </div>

                    <div className="input-group">

                        <label>Password</label>

                        <input
                        type="password"
                        className="input"
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={(e)=>setForm({...form,password:e.target.value})}
                        required
                        />

                    </div>

                    <button className="btn">

                        Login

                    </button>

                </form>

                <div className="auth-footer">

                    Don't have an account?{" "}

                    <Link to="/register">

                        Register

                    </Link>

                </div>

            </div>

        </div>

    );

}