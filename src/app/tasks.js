"use client";

import { useEffect, useState } from "react";

export default function Tasks({ client }) {
  const [tasks, setTasks] = useState(null);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      const rows = [];
      const size = 500;
      for (let offset = 0; active; offset += size) {
        const { data, error } = await client.from("shared_todos").select("id,title,is_complete")
          .order("created_at", { ascending: false }).order("id")
          .range(offset, offset + size - 1);
        if (!active) return;
        if (error) {
          setError("Could not load your list. Check the connection and database setup.");
          return;
        }
        rows.push(...data);
        if (data.length < size) break;
      }
      if (active) setTasks(rows);
    }
    load();
    return () => { active = false; };
  }, [client, attempt]);

  async function save(operation, apply) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const { data, error } = await operation;
      if (error) throw error;
      apply(data);
    } catch {
      setError("The change could not be saved. Refresh your list and try again.");
    } finally {
      setPending(false);
    }
  }

  function add(event) {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    save(client.from("shared_todos").insert({ title: value }).select("id,title,is_complete").single(), row => {
      setTasks(previous => [row, ...previous]);
      setTitle("");
      setFilter("All");
    });
  }

  function updateTask(id, changes) {
    save(client.from("shared_todos").update(changes).eq("id", id)
      .select("id,title,is_complete").single(), row => {
        setTasks(previous => previous.map(item => item.id === row.id ? row : item));
        if (changes.title) setEditingId(null);
      });
  }

  function remove(task) {
    save(client.from("shared_todos").delete().eq("id", task.id).select("id").single(), row => {
      setTasks(previous => previous.filter(item => item.id !== row.id));
    });
  }

  const completed = tasks?.filter(task => task.is_complete).length ?? 0;
  const visible = tasks?.filter(task => filter === "All" || task.is_complete === (filter === "Completed"));
  return <section className="desk">
    <div className="titleBar"><h1>Your To-Do List.</h1>{tasks && <span>{completed} of {tasks.length} complete</span>}</div>
    <form className="composer" onSubmit={add}><input aria-label="New task" placeholder="What needs doing?" maxLength={200} required value={title}
      disabled={!tasks || pending} onChange={e => setTitle(e.target.value)} />
      <button className="primary" disabled={!tasks || pending || !title.trim()}>+ Add task</button></form>
    <div className="filters" aria-label="Filter tasks" role="group">{["All", "Open", "Completed"].map(name =>
      <button key={name} aria-pressed={name === filter} onClick={() => setFilter(name)}>{name}</button>)}</div>
    {error && <div className="notice" role="alert">{error} <button className="quiet" onClick={() => {
      setTasks(null); setError(""); setAttempt(n => n + 1);
    }}>Refresh list</button></div>}
    {!tasks && !error && <p role="status">Loading tasks…</p>}
    {visible?.length === 0 && <p className="empty">{tasks.length ? "No " + filter.toLowerCase() + " tasks." : "Your list is empty. Add your first task above."}</p>}
    <ul>{visible?.map(task => <li key={task.id}>
      {editingId === task.id ? <form className="taskEditor" onSubmit={event => {
        event.preventDefault();
        if (draft.trim()) updateTask(task.id, { title: draft.trim() });
      }}>
        <input aria-label="Edit task title" autoFocus required maxLength={200} value={draft}
          disabled={pending} onChange={event => setDraft(event.target.value)} />
        <button className="primary" disabled={pending || !draft.trim()}>Save</button>
        <button className="quiet" type="button" disabled={pending} onClick={() => setEditingId(null)}>Cancel</button>
      </form> : <>
        <label className={task.is_complete ? "done" : ""}><input type="checkbox" checked={task.is_complete}
          disabled={pending} onChange={() => updateTask(task.id, { is_complete: !task.is_complete })} /><span>{task.title}</span></label>
        <div className="taskActions">
          <button className="quiet" disabled={pending} aria-label={"Edit " + task.title} onClick={() => {
            setDraft(task.title);
            setEditingId(task.id);
          }}>Edit</button>
          <button className="quiet" disabled={pending} aria-label={"Delete " + task.title} onClick={() => remove(task)}>Delete</button>
        </div></>}
    </li>)}</ul>
  </section>;
}
