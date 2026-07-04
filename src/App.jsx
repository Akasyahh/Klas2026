import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import { Heart, Search, Upload, PlusCircle } from "lucide-react";
import "./style.css";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

function App() {
  const [profiles, setProfiles] = useState([]);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    school: "",
    program: "",
    note: "",
    photo: null,
  });

  async function loadProfiles() {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("approved", true)
      .order("created_at", { ascending: false });

    if (!error) setProfiles(data || []);
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  const filtered = profiles.filter((p) =>
    [p.name, p.school, p.program, p.note]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  async function submitProfile(e) {
    e.preventDefault();
    setLoading(true);

    let photoUrl = "";

    if (form.photo) {
      const fileExt = form.photo.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("student-photos")
        .upload(fileName, form.photo);

      if (uploadError) {
        alert("Image upload failed: " + uploadError.message);
        setLoading(false);
        return;
      }

      const { data } = supabase.storage
        .from("student-photos")
        .getPublicUrl(fileName);

      photoUrl = data.publicUrl;
    }

    const { error } = await supabase.from("profiles").insert({
      name: form.name,
      school: form.school,
      program: form.program,
      note: form.note,
      photo_url: photoUrl,
      approved: true,
      likes: 0,
    });

    setLoading(false);

    if (error) {
      alert("Submit failed: " + error.message);
      return;
    }

    setForm({ name: "", school: "", program: "", note: "", photo: null });
    setFormOpen(false);
    loadProfiles();
  }

  async function likeProfile(profile) {
    const newLikes = (profile.likes || 0) + 1;

    const { error } = await supabase
      .from("profiles")
      .update({ likes: newLikes })
      .eq("id", profile.id);

    if (!error) {
      setProfiles((items) =>
        items.map((item) =>
          item.id === profile.id ? { ...item, likes: newLikes } : item
        )
      );
    }
  }

  return (
    <main>
      <header className="hero">
        <div>
          <p className="tag">Student Wall</p>
          <h1>ENG SOC 2025</h1>
          <p className="subtitle">
            Share your profile, school background and memories in one digital wall.
          </p>
        </div>

        <button className="addBtn" onClick={() => setFormOpen(true)}>
          <PlusCircle size={20} /> Add Profile
        </button>
      </header>

      <section className="toolbar">
        <div className="searchBox">
          <Search size={18} />
          <input
            placeholder="Search name, school, program..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {formOpen && (
        <section className="modal">
          <form className="formCard" onSubmit={submitProfile}>
            <h2>Add Student Profile</h2>

            <label>Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <label>School</label>
            <input
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
            />

            <label>Program / Institution</label>
            <input
              value={form.program}
              onChange={(e) => setForm({ ...form, program: e.target.value })}
            />

            <label>Short note</label>
            <textarea
              rows="3"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />

            <label className="uploadLabel">
              <Upload size={18} />
              Upload photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setForm({ ...form, photo: e.target.files?.[0] || null })
                }
              />
            </label>

            <div className="formActions">
              <button type="button" onClick={() => setFormOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="wall">
        {filtered.map((profile) => (
          <article className="card" key={profile.id}>
            <div className="cardTop">
              <div className="avatar">{profile.name?.[0]?.toUpperCase()}</div>
              <div>
                <strong>{profile.name}</strong>
                <span>just now</span>
              </div>
            </div>

            {profile.photo_url && (
              <img className="photo" src={profile.photo_url} alt={profile.name} />
            )}

            <div className="content">
              {profile.school && <p>{profile.school}</p>}
              {profile.program && <p>{profile.program}</p>}
              {profile.note && <p className="note">{profile.note}</p>}
            </div>

            <button className="like" onClick={() => likeProfile(profile)}>
              <Heart size={18} /> {profile.likes || 0}
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
