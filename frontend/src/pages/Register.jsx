import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import API from "../api/axios";
import "../styles/auth.css";

export default function Register() {

    const [form,setForm]=useState({
        name:"",
        email:"",
        password:""
    });

    const navigate=useNavigate();

    const handleSubmit=async(e)=>{

        e.preventDefault();

        try{

            const {data}=await API.post("/auth/register",form);

            localStorage.setItem("token",data.token);

            navigate("/dashboard");

        }

        catch(err){

            alert(err.response?.data?.message || "Registration failed");

        }

    };

    return(

        <div className="auth-page">

            <div className="auth-card">

                <div className="logo">

                    <UserPlus size={34}/>

                </div>

                <h1 className="auth-title">
                    Create Account
                </h1>

                <p className="auth-subtitle">

                    Join Smart AI Notes and organize your learning

                </p>

                <form onSubmit={handleSubmit}>

                    <div className="input-group">

                        <label>Full Name</label>

                        <input
                        type="text"
                        className="input"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e)=>setForm({...form,name:e.target.value})}
                        required
                        />

                    </div>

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
                        placeholder="Create a password"
                        value={form.password}
                        onChange={(e)=>setForm({...form,password:e.target.value})}
                        required
                        />

                    </div>

                    <button className="btn">

                        Create Account

                    </button>

                </form>

                <div className="auth-footer">

                    Already have an account?{" "}

                    <Link to="/login">

                        Login

                    </Link>

                </div>

            </div>

        </div>

    );

}