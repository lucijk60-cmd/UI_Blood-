import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Home, Compass, Plus, UserRound, Heart, MessageCircle, Send, Bookmark,
  MoreHorizontal, Search, Bell, Settings, Camera, Image as ImageIcon,
  Video, MapPin, Globe2, Lock, LogOut, Pencil, X, Check, Grid3X3,
  Users, ArrowLeft, Share2, Trash2, Menu
} from "lucide-react";

const starterPosts = [
  { id: 1, user: "sophia.lee", name: "Sophia Lee", avatar: "https://i.pravatar.cc/100?img=47", location: "Lisbon, Portugal", time: "2 hours ago", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1100", caption: "A little reminder to slow down and enjoy the view. 🌿", likes: 1284, comments: [{id:11,user:"alex",text:"Absolutely beautiful!"}], liked: false, saved: false },
  { id: 2, user: "marco.jpg", name: "Marco Silva", avatar: "https://i.pravatar.cc/100?img=12", location: "Kyoto, Japan", time: "5 hours ago", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1100", caption: "Quiet streets, warm light, and nowhere else to be.", likes: 892, comments: [], liked: false, saved: false },
  { id: 3, user: "nina.creates", name: "Nina Park", avatar: "https://i.pravatar.cc/100?img=44", location: "Seoul, South Korea", time: "1 day ago", image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1100", caption: "Night skies and city lights ✨", likes: 2301, comments: [], liked: false, saved: false }
];

const defaultProfile = {
  name: "Alex Morgan", username: "alexmorgan", bio: "Creating memories, one frame at a time. 📷\nTravel • Lifestyle • Design", website: "alexmorgan.com",
  avatar: "https://i.pravatar.cc/300?img=11",
  cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1400",
  followers: 12840, following: 684
};

function readStore(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}
function fileToData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
function Avatar({src, name, size="md"}) {
  return <img className={`avatar ${size}`} src={src} alt={name || "User avatar"} />;
}
function Modal({title, onClose, children}) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="modal">
      <header className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><X /></button></header>
      {children}
    </section>
  </div>;
}

export default function App({ HomeComponent = null }) {
  const [tab, setTab] = useState("home");
  const [posts, setPosts] = useState(() => readStore("socialspace_posts", starterPosts));
  const [profile, setProfile] = useState(() => readStore("socialspace_profile", defaultProfile));
  const [following, setFollowing] = useState(() => readStore("socialspace_following", []));
  const [modal, setModal] = useState(null);
  const [draft, setDraft] = useState({caption:"", location:"", file:null, preview:"", type:"image"});
  const [edit, setEdit] = useState(profile);
  const [commentText, setCommentText] = useState("");
  const [activeComment, setActiveComment] = useState(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const uploadRef = useRef(null);
  const avatarRef = useRef(null);
  const coverRef = useRef(null);

  useEffect(() => localStorage.setItem("socialspace_posts", JSON.stringify(posts)), [posts]);
  useEffect(() => localStorage.setItem("socialspace_profile", JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem("socialspace_following", JSON.stringify(following)), [following]);

  const myPosts = useMemo(() => posts.filter(p => p.user === profile.username), [posts, profile.username]);
  const filteredPosts = useMemo(() => posts.filter(p => `${p.name} ${p.user} ${p.caption}`.toLowerCase().includes(query.toLowerCase())), [posts, query]);

  function notify(message) { setToast(message); window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => setToast(""), 2400); }
  function openUpload() { setDraft({caption:"", location:"", file:null, preview:"", type:"image"}); setModal("upload"); }
  async function selectDraftFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) return notify("Please select an image or video.");
    const preview = await fileToData(file);
    setDraft(d => ({...d, file, preview, type:file.type.startsWith("video/") ? "video" : "image"}));
  }
  async function updateProfileImage(kind, file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return notify("Please choose an image file.");
    const data = await fileToData(file);
    setProfile(p => ({...p, [kind]:data}));
  }
  function publishPost(e) {
    e.preventDefault();
    if (!draft.preview) return notify("Choose a photo or video first.");
    const post = {id:Date.now(), user:profile.username, name:profile.name, avatar:profile.avatar, location:draft.location || "Somewhere", time:"Just now", image:draft.preview, mediaType:draft.type, caption:draft.caption, likes:0, comments:[], liked:false, saved:false};
    setPosts(p => [post, ...p]); setModal(null); setTab("profile"); notify("Your post is live!");
  }
  function toggleLike(id) {
    setPosts(ps => ps.map(p => p.id === id ? {...p, liked:!p.liked, likes:p.likes + (p.liked ? -1 : 1)} : p));
  }
  function toggleSave(id) {
    setPosts(ps => ps.map(p => p.id === id ? {...p, saved:!p.saved} : p));
    notify("Saved posts updated");
  }
  function addComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPosts(ps => ps.map(p => p.id === activeComment ? {...p, comments:[...p.comments, {id:Date.now(), user:profile.username, text:commentText.trim()}]} : p));
    setCommentText("");
  }
  function saveProfile(e) { e.preventDefault(); setProfile(edit); setModal(null); notify("Profile updated"); }
  function follow(user) { setFollowing(f => f.includes(user) ? f.filter(x => x !== user) : [...f, user]); }
  function removePost(id) { if (window.confirm("Delete this post?")) { setPosts(ps => ps.filter(p => p.id !== id)); notify("Post deleted"); } }
  function sharePost(post) {
    const url = `${window.location.origin}/?post=${post.id}`;
    if (navigator.share) navigator.share({title:`Post by ${post.name}`, text:post.caption, url}).catch(()=>{});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(()=>notify("Post link copied"));
    else notify("Sharing is not supported in this browser.");
  }

  const navItems = [
    {id:"home", label:"Home", icon:Home}, {id:"for-you", label:"For You", icon:Compass},
    {id:"upload", label:"Create", icon:Plus}, {id:"profile", label:"Profile", icon:UserRound}
  ];

  function PostCard({post}) {
    const mine = post.user === profile.username;
    return <article className="post-card">
      <div className="post-top">
        <div className="post-author"><Avatar src={post.avatar} name={post.name}/><div><strong>{post.name}</strong><span>@{post.user} · {post.time}</span>{post.location && <small><MapPin size={12}/>{post.location}</small>}</div></div>
        <button className="icon-btn" onClick={() => mine ? removePost(post.id) : notify("More options coming soon")} aria-label="More options">{mine ? <Trash2 size={18}/> : <MoreHorizontal/>}</button>
      </div>
      {post.mediaType === "video" ? <video className="post-media" src={post.image} controls /> : <img className="post-media" src={post.image} alt={post.caption || "Post"} loading="lazy"/>}
      <div className="post-actions">
        <div className="action-left">
          <button className={`action-btn ${post.liked ? "liked" : ""}`} onClick={() => toggleLike(post.id)} aria-label="Like"><Heart fill={post.liked ? "currentColor" : "none"}/></button>
          <button className="action-btn" onClick={() => setActiveComment(post.id)} aria-label="Comment"><MessageCircle/></button>
          <button className="action-btn" onClick={() => sharePost(post)} aria-label="Share"><Send/></button>
        </div>
        <button className={`action-btn ${post.saved ? "saved" : ""}`} onClick={() => toggleSave(post.id)} aria-label="Save"><Bookmark fill={post.saved ? "currentColor" : "none"}/></button>
      </div>
      <div className="post-copy"><strong>{post.likes.toLocaleString()} likes</strong><p><b>{post.user}</b> {post.caption}</p><button className="muted-link" onClick={() => setActiveComment(post.id)}>View all {post.comments.length} comments</button></div>
      {activeComment === post.id && <div className="inline-comments">
        {post.comments.map(c => <p key={c.id}><b>{c.user}</b> {c.text}</p>)}
        <form onSubmit={addComment}><input value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder="Add a comment..." /><button type="submit">Post</button><button type="button" className="muted-link" onClick={()=>setActiveComment(null)}>Close</button></form>
      </div>}
    </article>;
  }

  function renderHome() {
    if (HomeComponent) return <HomeComponent />;
    return <div className="external-home"><div className="external-icon"><Home size={28}/></div><h2>Home is connected to another app</h2><p>This Social UI does not create a second Home feed. Connect your existing Home screen by passing it as <code>HomeComponent</code>.</p><button className="primary-btn" onClick={()=>setTab("for-you")}>Explore For You <Compass size={17}/></button></div>;
  }

  return <div className="app-shell">
    <aside className="desktop-sidebar">
      <div className="brand"><span className="brand-mark">S</span><span>SocialSpace</span></div>
      <nav>{navItems.map(item => <button key={item.id} className={`side-link ${tab===item.id?"active":""}`} onClick={()=>item.id==="upload"?openUpload():setTab(item.id)}><item.icon size={21}/>{item.label}</button>)}</nav>
      <div className="sidebar-bottom"><button className="side-link" onClick={()=>setModal("settings")}><Settings size={20}/>Settings</button><div className="mini-profile"><Avatar src={profile.avatar} name={profile.name}/><div><b>{profile.name}</b><small>@{profile.username}</small></div><MoreHorizontal size={18}/></div></div>
    </aside>

    <main className="main-content">
      <header className="mobile-header"><div className="brand"><span className="brand-mark">S</span><span>SocialSpace</span></div><button className="icon-btn" onClick={()=>setModal("settings")}><Settings/></button></header>
      {tab === "home" && renderHome()}
      {tab === "for-you" && <section className="feed-page">
        <div className="page-heading"><div><p className="eyebrow">DISCOVER</p><h1>For You</h1><p className="subheading">Fresh stories from the community.</p></div><button className="icon-btn notification-btn" onClick={()=>notify("You're all caught up!")}><Bell/><i/></button></div>
        <div className="search-bar"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search people or posts..." /></div>
        <div className="feed-layout"><div className="post-list">{filteredPosts.length ? filteredPosts.map(post=><PostCard key={post.id} post={post}/>) : <div className="empty-state">No posts found. Try another search.</div>}</div>
          <aside className="right-rail"><div className="suggest-card"><h3>Your profile</h3><div className="suggest-user"><Avatar src={profile.avatar} name={profile.name}/><div><b>{profile.name}</b><small>@{profile.username}</small></div></div><button className="text-btn" onClick={()=>setTab("profile")}>View profile</button></div><div className="suggest-card"><h3>People to discover</h3>{[{name:"Olivia Chen",user:"olivia.chen",img:32},{name:"Noah Williams",user:"noah.w",img:15},{name:"Mia Johnson",user:"mia.j",img:49}].map(u=><div className="suggest-row" key={u.user}><Avatar src={`https://i.pravatar.cc/100?img=${u.img}`} name={u.name}/><div><b>{u.name}</b><small>@{u.user}</small></div><button className="follow-btn" onClick={()=>follow(u.user)}>{following.includes(u.user)?"Following":"Follow"}</button></div>)}</div></aside>
        </div>
      </section>}
      {tab === "profile" && <section className="profile-page">
        <div className="profile-title"><div><p className="eyebrow">YOUR SPACE</p><h1>Profile</h1></div><button className="outline-btn" onClick={()=>{setEdit(profile);setModal("edit");}}><Pencil size={16}/> Edit profile</button></div>
        <div className="profile-cover" style={{backgroundImage:`url(${profile.cover})`}}><button className="cover-edit" onClick={()=>coverRef.current?.click()}><Camera size={16}/> Change cover</button><input ref={coverRef} hidden type="file" accept="image/*" onChange={e=>updateProfileImage("cover",e.target.files[0])}/></div>
        <div className="profile-info">
          <div className="profile-avatar-wrap"><Avatar src={profile.avatar} name={profile.name} size="xl"/><button className="avatar-edit" onClick={()=>avatarRef.current?.click()}><Camera size={15}/></button><input ref={avatarRef} hidden type="file" accept="image/*" onChange={e=>updateProfileImage("avatar",e.target.files[0])}/></div>
          <div className="profile-main"><div className="profile-name-row"><div><h2>{profile.name}</h2><span>@{profile.username}</span></div><button className="outline-btn mobile-edit" onClick={()=>{setEdit(profile);setModal("edit");}}><Pencil size={15}/> Edit</button></div><p className="bio">{profile.bio}</p>{profile.website && <a className="website" href={`https://${profile.website}`} target="_blank" rel="noreferrer"><Globe2 size={15}/>{profile.website}</a>}
            <div className="stats"><div><b>{myPosts.length}</b><span>Posts</span></div><div><b>{profile.followers.toLocaleString()}</b><span>Followers</span></div><div><b>{profile.following.toLocaleString()}</b><span>Following</span></div></div>
          </div>
        </div>
        <div className="profile-tabs"><button className="selected"><Grid3X3 size={17}/> POSTS</button><button onClick={()=>notify("Tagged posts will appear here.")}><Users size={17}/> TAGGED</button><button onClick={()=>notify("Saved posts are available from each post's bookmark icon.")}><Bookmark size={17}/> SAVED</button></div>
        {myPosts.length ? <div className="profile-grid">{myPosts.map(p=><button key={p.id} className="grid-post" onClick={()=>setModal({type:"post",post:p})}>{p.mediaType==="video"?<video src={p.image}/>:<img src={p.image} alt={p.caption}/>}<span><Heart size={15} fill="white"/> {p.likes}</span></button>)}</div> : <div className="empty-profile"><div><ImageIcon size={30}/></div><h3>Share your first moment</h3><p>Your photos and videos will appear here.</p><button className="primary-btn" onClick={openUpload}><Plus size={17}/> Create post</button></div>}
      </section>}
    </main>

    <nav className="bottom-nav">{navItems.map(item=><button key={item.id} className={`${tab===item.id?"active":""} ${item.id==="upload"?"create-nav":""}`} onClick={()=>item.id==="upload"?openUpload():setTab(item.id)} aria-label={item.label}><item.icon size={item.id==="upload"?25:22}/><span>{item.label}</span></button>)}</nav>

    {modal==="upload" && <Modal title="Create a post" onClose={()=>setModal(null)}><form className="modal-body" onSubmit={publishPost}>
      <div className="upload-drop" onClick={()=>uploadRef.current?.click()}>{draft.preview ? draft.type==="video" ? <video src={draft.preview} controls/> : <img src={draft.preview} alt="Upload preview"/> : <><div className="upload-symbol"><ImageIcon size={27}/></div><h3>Choose a photo or video</h3><p>JPG, PNG, GIF or MP4</p><span className="outline-btn">Browse files</span></>}<input ref={uploadRef} hidden type="file" accept="image/*,video/*" onChange={e=>selectDraftFile(e.target.files[0])}/></div>
      <label className="field-label">Caption<textarea rows="3" value={draft.caption} onChange={e=>setDraft(d=>({...d,caption:e.target.value}))} placeholder="Write something about this moment..."/></label>
      <label className="field-label">Location <div className="input-icon"><MapPin size={17}/><input value={draft.location} onChange={e=>setDraft(d=>({...d,location:e.target.value}))} placeholder="Add a location (optional)"/></div></label>
      <div className="modal-footer"><span className="privacy-note"><Globe2 size={15}/> Public</span><button className="primary-btn" type="submit" disabled={!draft.preview}>Share post</button></div>
    </form></Modal>}

    {modal==="edit" && <Modal title="Edit profile" onClose={()=>setModal(null)}><form className="modal-body" onSubmit={saveProfile}>
      <div className="edit-avatar-line"><Avatar src={edit.avatar} name={edit.name} size="lg"/><div><b>{edit.name}</b><button type="button" className="text-btn" onClick={()=>avatarRef.current?.click()}>Change profile photo</button></div></div>
      <label className="field-label">Name<input value={edit.name} onChange={e=>setEdit(p=>({...p,name:e.target.value}))}/></label>
      <label className="field-label">Username<input value={edit.username} onChange={e=>setEdit(p=>({...p,username:e.target.value.replace(/\s/g,"")}))}/></label>
      <label className="field-label">Bio<textarea rows="3" value={edit.bio} onChange={e=>setEdit(p=>({...p,bio:e.target.value}))}/></label>
      <label className="field-label">Website<input value={edit.website} onChange={e=>setEdit(p=>({...p,website:e.target.value}))}/></label>
      <div className="modal-footer"><button type="button" className="outline-btn" onClick={()=>setModal(null)}>Cancel</button><button className="primary-btn" type="submit"><Check size={16}/> Save changes</button></div>
    </form></Modal>}

    {modal==="settings" && <Modal title="Settings" onClose={()=>setModal(null)}><div className="settings-list">
      <button onClick={()=>{setModal("edit");setEdit(profile)}}><UserRound/> Edit account details <span>›</span></button>
      <button onClick={()=>notify("Privacy settings need a backend to sync across devices.")}><Lock/> Privacy and security <span>›</span></button>
      <button onClick={()=>notify("Notification preferences are ready for backend integration.")}><Bell/> Notifications <span>›</span></button>
      <button onClick={()=>notify("Your current data is stored in this browser.")}><Settings/> Data and storage <span>›</span></button>
      <button className="danger" onClick={()=>{if(confirm("Clear locally saved posts and profile changes?")){localStorage.clear();location.reload();}}}><LogOut/> Reset local demo data <span>›</span></button>
      <p className="settings-note">This starter stores data in this browser only. Add authentication and a server database for real accounts and cross-device sync.</p>
    </div></Modal>}

    {modal?.type==="post" && <Modal title="Post" onClose={()=>setModal(null)}><div className="post-detail"><img src={modal.post.image} alt={modal.post.caption}/><p>{modal.post.caption}</p><span>{modal.post.likes} likes</span></div></Modal>}
    {toast && <div className="toast">{toast}</div>}
  </div>;
}
