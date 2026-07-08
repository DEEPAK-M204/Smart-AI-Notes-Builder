import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, ArrowLeft } from "lucide-react";
import API from "../api/axios";
import "../styles/upload.css";

export default function CreateNote(){

const [title,setTitle]=useState("");
const [image,setImage]=useState(null);
const [preview,setPreview]=useState(null);
const [loading,setLoading]=useState(false);
const [status,setStatus]=useState("");

const navigate=useNavigate();

const handleImageChange=(e)=>{

const file=e.target.files[0];

if(!file) return;

setImage(file);

setPreview(URL.createObjectURL(file));

};

const handleSubmit=async(e)=>{

e.preventDefault();

if(!image){

alert("Please select an image.");

return;

}

setLoading(true);

setStatus("Uploading image...");

try{

const formData=new FormData();

formData.append("title",title);

formData.append("image",image);

setStatus("🤖 AI is extracting text from your image...");

const {data}=await API.post("/notes",formData,{
headers:{
"Content-Type":"multipart/form-data"
}
});

setStatus("📚 AI is generating your study notes...");

navigate(`/notes/${data._id}`);

}

catch(err){

alert(err.response?.data?.message || "Upload failed");

setLoading(false);

setStatus("");

}

};

return(

<div className="upload-page">

<div className="upload-container">

<button
className="back-btn"
onClick={()=>navigate("/dashboard")}
>

<ArrowLeft size={18}/>

</button>

<div className="upload-card">

<h1 className="upload-title">

Upload Study Notes

</h1>

<p className="upload-subtitle">

Upload a handwritten note or textbook page. Our AI will extract the text, generate a clean summary, and create a quiz for revision.

</p>

<form onSubmit={handleSubmit}>

<input
className="upload-input"
placeholder="Enter a title for your note"
value={title}
onChange={(e)=>setTitle(e.target.value)}
required
/>

<label className="drop-area">

<UploadCloud size={55} color="#0F766E"/>

<p>

Click here to choose an image

</p>

<input
type="file"
accept="image/jpeg,image/png,image/webp"
className="hidden-input"
onChange={handleImageChange}
required
/>

</label>

{

preview &&

<div className="preview-box">

<img
src={preview}
alt="Preview"
/>

</div>

}

<button
type="submit"
className="upload-btn"
disabled={loading}
>

{

loading

?

"Processing..."

:

"Upload & Generate Notes"

}

</button>

{

status &&

<div className="status-box">

{status}

</div>

}

</form>

</div>

</div>

</div>

);

}