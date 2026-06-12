import { useState, useRef } from "react";

const ASSIGNEES = [
  { id: 1, name: "Alex Kim",    initials: "AK", color: "#7F77DD" },
  { id: 2, name: "Sara Patel",  initials: "SP", color: "#1D9E75" },
  { id: 3, name: "James Wu",    initials: "JW", color: "#D85A30" },
  { id: 4, name: "Mia Chen",    initials: "MC", color: "#D4537E" },
];

const PRIORITY = {
  high:   { label: "High",   bg: "#FCEBEB", color: "#A32D2D" },
  medium: { label: "Medium", bg: "#FAEEDA", color: "#854F0B" },
  low:    { label: "Low",    bg: "#EAF3DE", color: "#3B6D11" },
};

const INITIAL_COLUMNS = [
  {
    id: "backlog",
    title: "Backlog",
    accent: "#888780",
    cards: [
      { id: "c1", title: "Redesign onboarding flow", priority: "medium", assignees: [1, 3], tags: ["design"] },
      { id: "c2", title: "Write API documentation", priority: "low",    assignees: [2],    tags: ["docs"] },
    ],
  },
  {
    id: "todo",
    title: "To do",
    accent: "#378ADD",
    cards: [
      { id: "c3", title: "Set up CI/CD pipeline",    priority: "high",   assignees: [3],    tags: ["devops"] },
      { id: "c4", title: "Fix auth token expiry bug", priority: "high",   assignees: [1, 4], tags: ["bug"] },
    ],
  },
  {
    id: "inprogress",
    title: "In progress",
    accent: "#7F77DD",
    cards: [
      { id: "c5", title: "Build notification service", priority: "medium", assignees: [2, 3], tags: ["backend"] },
    ],
  },
  {
    id: "review",
    title: "Review",
    accent: "#D85A30",
    cards: [
      { id: "c6", title: "User profile page redesign", priority: "low", assignees: [4], tags: ["design"] },
    ],
  },
  {
    id: "done",
    title: "Done",
    accent: "#1D9E75",
    cards: [
      { id: "c7", title: "Setup project repository", priority: "low", assignees: [1], tags: ["setup"] },
    ],
  },
];

let nextId = 100;

function Avatar({ assigneeId, size = 26 }) {
  const a = ASSIGNEES.find(x => x.id === assigneeId);
  if (!a) return null;
  return (
    <div title={a.name} style={{
      width: size, height: size, borderRadius: "50%",
      background: a.color + "22", border: `1.5px solid ${a.color}55`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: 500, color: a.color,
      flexShrink: 0, userSelect: "none",
    }}>{a.initials}</div>
  );
}

function Tag({ label }) {
  return (
    <span style={{
      fontSize: 10, padding: "2px 7px", borderRadius: 99,
      background: "#F1EFE8", color: "#5F5E5A",
      border: "0.5px solid #D3D1C7", fontWeight: 500,
    }}>{label}</span>
  );
}

function PriorityBadge({ level }) {
  const p = PRIORITY[level];
  return (
    <span style={{
      fontSize: 10, padding: "2px 7px", borderRadius: 99,
      background: p.bg, color: p.color, fontWeight: 500,
    }}>{p.label}</span>
  );
}

function Card({ card, colId, onDragStart, openModal }) {
  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, card.id, colId)}
      onClick={() => openModal(card, colId)}
      style={{
        background: "#fff", border: "0.5px solid #e5e7eb",
        borderRadius: 10, padding: "12px 14px",
        cursor: "grab", userSelect: "none",
        transition: "box-shadow 0.15s, transform 0.1s",
        display: "flex", flexDirection: "column", gap: 9,
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 2px 10px rgba(0,0,0,0.08)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}
    >
      <p style={{ fontSize: 13, fontWeight: 500, color: "#111", lineHeight: 1.4, margin: 0 }}>{card.title}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        <PriorityBadge level={card.priority} />
        {card.tags.map(t => <Tag key={t} label={t} />)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: -4 }}>
          {card.assignees.map((aid, i) => (
            <div key={aid} style={{ marginLeft: i > 0 ? -8 : 0 }}>
              <Avatar assigneeId={aid} size={24} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddCardForm({ colId, onAdd, onCancel }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignees, setAssignees] = useState([]);

  const toggleAssignee = (id) => setAssignees(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  const submit = () => {
    if (!title.trim()) return;
    onAdd(colId, { id: `c${nextId++}`, title: title.trim(), priority, assignees, tags: [] });
    onCancel();
  };

  return (
    <div style={{ background: "#fff", border: "0.5px solid #d1d5db", borderRadius: 10, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
      <textarea
        autoFocus
        rows={2}
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } if (e.key === "Escape") onCancel(); }}
        placeholder="Card title…"
        style={{ fontSize: 13, border: "0.5px solid #d1d5db", borderRadius: 6, padding: "7px 10px", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: 1.4 }}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {Object.entries(PRIORITY).map(([k, v]) => (
          <button key={k} onClick={() => setPriority(k)} style={{
            fontSize: 11, padding: "3px 9px", borderRadius: 99, cursor: "pointer", fontWeight: 500,
            background: priority === k ? v.bg : "#f9fafb",
            color: priority === k ? v.color : "#6b7280",
            border: priority === k ? `1px solid ${v.color}55` : "0.5px solid #e5e7eb",
          }}>{v.label}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {ASSIGNEES.map(a => (
          <div key={a.id} onClick={() => toggleAssignee(a.id)} title={a.name} style={{
            width: 26, height: 26, borderRadius: "50%", cursor: "pointer",
            background: assignees.includes(a.id) ? a.color + "33" : "#f3f4f6",
            border: assignees.includes(a.id) ? `2px solid ${a.color}` : "1.5px solid #e5e7eb",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 9, fontWeight: 500, color: assignees.includes(a.id) ? a.color : "#9ca3af",
          }}>{a.initials}</div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={submit} style={{
          fontSize: 12, padding: "6px 14px", borderRadius: 6, cursor: "pointer",
          background: "#2563eb", color: "#fff", border: "none", fontWeight: 500,
        }}>Add card</button>
        <button onClick={onCancel} style={{
          fontSize: 12, padding: "6px 12px", borderRadius: 6, cursor: "pointer",
          background: "transparent", color: "#6b7280", border: "0.5px solid #e5e7eb",
        }}>Cancel</button>
      </div>
    </div>
  );
}

function CardModal({ card, colId, columns, onClose, onSave, onDelete, onMove }) {
  const [title, setTitle] = useState(card.title);
  const [priority, setPriority] = useState(card.priority);
  const [assignees, setAssignees] = useState(card.assignees);

  const toggleAssignee = (id) => setAssignees(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  return (
    <div onClick={onClose} style={{
      position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#fff", borderRadius: 14, padding: 24, width: 420,
        display: "flex", flexDirection: "column", gap: 16,
        border: "0.5px solid #e5e7eb",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ fontSize: 13, color: "#9ca3af", fontWeight: 500 }}>Edit card</p>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#9ca3af", lineHeight: 1 }}>✕</button>
        </div>

        <textarea rows={3} value={title} onChange={e => setTitle(e.target.value)}
          style={{ fontSize: 14, fontWeight: 500, border: "0.5px solid #d1d5db", borderRadius: 8, padding: "9px 12px", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: 1.5 }} />

        <div>
          <p style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Priority</p>
          <div style={{ display: "flex", gap: 6 }}>
            {Object.entries(PRIORITY).map(([k, v]) => (
              <button key={k} onClick={() => setPriority(k)} style={{
                fontSize: 12, padding: "4px 12px", borderRadius: 99, cursor: "pointer", fontWeight: 500,
                background: priority === k ? v.bg : "#f9fafb",
                color: priority === k ? v.color : "#6b7280",
                border: priority === k ? `1px solid ${v.color}55` : "0.5px solid #e5e7eb",
              }}>{v.label}</button>
            ))}
          </div>
        </div>

        <div>
          <p style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Assignees</p>
          <div style={{ display: "flex", gap: 8 }}>
            {ASSIGNEES.map(a => (
              <div key={a.id} onClick={() => toggleAssignee(a.id)} title={a.name} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer",
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: assignees.includes(a.id) ? a.color + "22" : "#f3f4f6",
                  border: assignees.includes(a.id) ? `2px solid ${a.color}` : "1.5px solid #e5e7eb",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 500, color: assignees.includes(a.id) ? a.color : "#9ca3af",
                }}>{a.initials}</div>
                <span style={{ fontSize: 10, color: assignees.includes(a.id) ? "#374151" : "#9ca3af" }}>{a.name.split(" ")[0]}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Move to column</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {columns.filter(c => c.id !== colId).map(c => (
              <button key={c.id} onClick={() => { onMove(card.id, colId, c.id); onClose(); }} style={{
                fontSize: 11, padding: "4px 10px", borderRadius: 6, cursor: "pointer",
                background: "#f9fafb", color: "#374151", border: `0.5px solid #e5e7eb`,
                fontWeight: 500,
              }}>{c.title}</button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 4, borderTop: "0.5px solid #f3f4f6" }}>
          <button onClick={() => { onDelete(card.id, colId); onClose(); }} style={{
            fontSize: 12, padding: "7px 14px", borderRadius: 7, cursor: "pointer",
            background: "#FCEBEB", color: "#A32D2D", border: "0.5px solid #F7C1C1", fontWeight: 500,
          }}>Delete</button>
          <button onClick={() => { onSave(card.id, colId, { title, priority, assignees }); onClose(); }} style={{
            fontSize: 12, padding: "7px 18px", borderRadius: 7, cursor: "pointer",
            background: "#2563eb", color: "#fff", border: "none", fontWeight: 500,
          }}>Save changes</button>
        </div>
      </div>
    </div>
  );
}

export default function KanbanBoard() {
  const [columns, setColumns] = useState(INITIAL_COLUMNS);
  const [addingTo, setAddingTo] = useState(null);
  const [modal, setModal] = useState(null);

  const dragCard = useRef(null);
  const dragFromCol = useRef(null);
  const dragOverCol = useRef(null);

  const onDragStart = (e, cardId, colId) => {
    dragCard.current = cardId;
    dragFromCol.current = colId;
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e, colId) => {
    e.preventDefault();
    dragOverCol.current = colId;
  };

  const onDrop = (e, toColId) => {
    e.preventDefault();
    const fromColId = dragFromCol.current;
    const cardId = dragCard.current;
    if (!cardId || fromColId === toColId) return;
    moveCard(cardId, fromColId, toColId);
    dragCard.current = null;
    dragFromCol.current = null;
  };

  const moveCard = (cardId, fromColId, toColId) => {
    setColumns(prev => {
      const cols = prev.map(c => ({ ...c, cards: [...c.cards] }));
      const fromCol = cols.find(c => c.id === fromColId);
      const toCol = cols.find(c => c.id === toColId);
      const idx = fromCol.cards.findIndex(c => c.id === cardId);
      const [card] = fromCol.cards.splice(idx, 1);
      toCol.cards.push(card);
      return cols;
    });
  };

  const addCard = (colId, card) => {
    setColumns(prev => prev.map(c => c.id === colId ? { ...c, cards: [...c.cards, card] } : c));
  };

  const deleteCard = (cardId, colId) => {
    setColumns(prev => prev.map(c => c.id === colId ? { ...c, cards: c.cards.filter(x => x.id !== cardId) } : c));
  };

  const saveCard = (cardId, colId, updates) => {
    setColumns(prev => prev.map(c => c.id === colId ? {
      ...c, cards: c.cards.map(x => x.id === cardId ? { ...x, ...updates } : x)
    } : c));
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fb", fontFamily: "system-ui, -apple-system, sans-serif", position: "relative" }}>
      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "0.5px solid #e5e7eb", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, background: "#EDE9FE", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="1" width="5" height="12" rx="1.5" fill="#7C3AED"/><rect x="8" y="1" width="5" height="7" rx="1.5" fill="#A78BFA"/></svg>
          </div>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#111" }}>Sprint board</span>
        </div>
        <div style={{ display: "flex", gap: -6 }}>
          {ASSIGNEES.map((a, i) => (
            <div key={a.id} style={{ marginLeft: i > 0 ? -8 : 0 }}>
              <Avatar assigneeId={a.id} size={30} />
            </div>
          ))}
        </div>
      </div>

      {/* Board */}
      <div style={{ display: "flex", gap: 14, padding: "20px 20px", overflowX: "auto", alignItems: "flex-start", minHeight: "calc(100vh - 57px)" }}>
        {columns.map(col => (
          <div
            key={col.id}
            onDragOver={e => onDragOver(e, col.id)}
            onDrop={e => onDrop(e, col.id)}
            style={{ width: 240, flexShrink: 0, display: "flex", flexDirection: "column", gap: 0 }}
          >
            {/* Column header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, paddingLeft: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.accent }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "#374151", letterSpacing: "0.02em" }}>{col.title}</span>
                <span style={{ fontSize: 11, color: "#9ca3af", background: "#f3f4f6", borderRadius: 99, padding: "1px 7px", fontWeight: 500 }}>{col.cards.length}</span>
              </div>
              <button
                onClick={() => setAddingTo(addingTo === col.id ? null : col.id)}
                style={{ width: 22, height: 22, borderRadius: 5, background: "transparent", border: "0.5px solid #e5e7eb", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", fontSize: 16, lineHeight: 1 }}
                title="Add card"
              >+</button>
            </div>

            {/* Drop zone */}
            <div style={{ minHeight: 40, display: "flex", flexDirection: "column", gap: 8 }}>
              {col.cards.map(card => (
                <Card key={card.id} card={card} colId={col.id} onDragStart={onDragStart} openModal={(c, cid) => setModal({ card: c, colId: cid })} />
              ))}

              {addingTo === col.id && (
                <AddCardForm colId={col.id} onAdd={addCard} onCancel={() => setAddingTo(null)} />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <CardModal
          card={modal.card}
          colId={modal.colId}
          columns={columns}
          onClose={() => setModal(null)}
          onSave={saveCard}
          onDelete={deleteCard}
          onMove={moveCard}
        />
      )}
    </div>
  );
}