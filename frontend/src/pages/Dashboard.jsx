import {useEffect,useState} from "react";
import {useNavigate} from "react-router-dom";
import API from "../api/axios";

import {

NotebookPen,
Upload,
LogOut,
Trash2,
Eye,
FileText

} from "lucide-react";

import "../styles/dashboard.css";

export default function Dashboard(){

const [notes,setNotes]=useState([]);

const navigate=useNavigate();

const fetchNotes=async()=>{

const {data}=await API.get("/notes");

setNotes(data);

};

useEffect(()=>{

fetchNotes();

},[]);

const deleteNote=async(id)=>{

if(!window.confirm("Delete this note?")) return;

await API.delete(`/notes/${id}`);

fetchNotes();

};

const logout=()=>{

localStorage.removeItem("token");

navigate("/login");

};

return(

<div className="dashboard-page">

<div className="dashboard-container">

<div className="dashboard-header">

<div className="dashboard-title">

<h1>📚 Smart AI Notes</h1>

<p>Your AI-powered study companion</p>

</div>

<div className="dashboard-actions">

<button
className="primary-btn"
onClick={()=>navigate("/create")}
>

<Upload size={18}/>

&nbsp;

Upload Note

</button>

<button
className="secondary-btn"
onClick={logout}
>

<LogOut size={18}/>

</button>

</div>

</div>

<div className="stats-grid">

<div className="stat-card">

<FileText size={30}/>

<h2>{notes.length}</h2>

<p>Total Notes</p>

</div>

<div className="stat-card">

<NotebookPen size={30}/>

<h2>{notes.length}</h2>

<p>AI Summaries</p>

</div>

<div className="stat-card">

🧠

<h2>{notes.reduce((sum,n)=>sum+(n.quiz?.length||0),0)}</h2>

<p>Quiz Questions</p>

</div>

</div>

{

notes.length===0?

(

<div className="empty-state">

<NotebookPen
size={60}
color="#0F766E"
/>

<h2>No Notes Yet</h2>

<p>

Upload your first handwritten note or book page and let AI summarize it.

</p>

<button

className="primary-btn"

onClick={()=>navigate("/create")}

>

Upload First Note

</button>

</div>

)

:

(

<div className="notes-grid">

{

notes.map(note=>(

<div

className="note-card"

key={note._id}

>

<h3>

{note.title}

</h3>

<p className="note-summary">

{note.summary?.slice(0,170)}...

</p>

<div className="note-footer">

<small>

{

new Date(note.createdAt).toLocaleDateString()

}

</small>

<div className="card-buttons">

<button

className="view-btn"

onClick={()=>navigate(`/notes/${note._id}`)}

>

<Eye size={18}/>

</button>

<button

className="delete-btn"

onClick={()=>deleteNote(note._id)}

>

<Trash2 size={18}/>

</button>

</div>

</div>

</div>

))

}

</div>

)

}

</div>

</div>

);

}