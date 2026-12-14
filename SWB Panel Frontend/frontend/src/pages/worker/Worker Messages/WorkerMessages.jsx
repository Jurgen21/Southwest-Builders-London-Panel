import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import Sidebar from "../../../components/Sidebar/WorkerSidebar/WorkerSidebar.jsx";
import Navbar from "../../../components/Navbar/WorkerNavbar/WorkerNavbar.jsx";
import "../../owner/Messages/Messages.css";

const API = "http://localhost:8080";
const COLORS = ["av-purple", "av-coral", "av-teal"];

const initials = (e) => `${e.firstName?.[0] ?? ""}${e.lastName?.[0] ?? ""}`.toUpperCase();
const formatTime = (iso) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const formatRole = (r) =>
    r ? r.charAt(0).toUpperCase() + r.slice(1).toLowerCase() : "";

function WorkerMessages() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [contacts, setContacts] = useState([]);
    const [selected, setSelected] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [search, setSearch] = useState("");
    const [currentUserId, setCurrentUserId] = useState(null);

    const clientRef = useRef(null);
    const bottomRef = useRef(null);

    const token = localStorage.getItem("token");
    const businessId = localStorage.getItem("businessId");
    const projectId = 1;

    const authHeaders = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        fetch(`${API}/api/user/me`, { headers: authHeaders })
            .then((r) => r.json())
            .then((d) => setCurrentUserId(Number(d.id)));

        fetch(`${API}/api/user/contacts/${businessId}`, { headers: authHeaders })
            .then((r) => r.json())
            .then((data) => setContacts(Array.isArray(data) ? data : []));

        fetch(`${API}/api/messages/getMessages/${businessId}`, { headers: authHeaders })
            .then((r) => r.json())
            .then((data) => setMessages(Array.isArray(data) ? data : []));
    }, []);

    useEffect(() => {
        const client = new Client({
            brokerURL: "ws://localhost:8080/ws",
            connectHeaders: authHeaders,
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe("/user/queue/messages", (frame) => {
                    const msg = JSON.parse(frame.body);
                    setMessages((prev) =>
                        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
                    );
                });
            },
            onStompError: (frame) => console.error("STOMP error:", frame.headers["message"]),
        });

        client.activate();
        clientRef.current = client;

        return () => client.deactivate();
    }, []);

    const conversation =
        selected && currentUserId !== null
            ? messages.filter(
                (m) =>
                    (Number(m.senderId) === currentUserId &&
                        Number(m.receiverId) === Number(selected.id)) ||
                    (Number(m.senderId) === Number(selected.id) &&
                        Number(m.receiverId) === currentUserId)
            )
            : [];

    const lastMessageWith = (contactId) => {
        const list = messages.filter(
            (m) =>
                (Number(m.senderId) === currentUserId && Number(m.receiverId) === Number(contactId)) ||
                (Number(m.senderId) === Number(contactId) && Number(m.receiverId) === currentUserId)
        );
        return list[list.length - 1];
    };

    useEffect(() => {
        if (!selected && contacts.length > 0) {
            const owner = contacts.find((c) => c.role?.toUpperCase() === "OWNER");
            if (owner && Number(owner.id) !== currentUserId) setSelected(owner);
        }
    }, [contacts, currentUserId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [conversation.length, selected]);

    const sendMessage = () => {
        if (!text.trim() || !selected || !clientRef.current?.connected) return;

        clientRef.current.publish({
            destination: "/app/chat.send",
            body: JSON.stringify({ receiverId: selected.id, projectId, text }),
        });

        setText("");
    };

    const deleteMessage = async (id) => {
        if (!window.confirm("Are you sure you want to delete this message?")) return;

        const res = await fetch(`${API}/api/messages/deleteMessage/${id}/${businessId}`, {
            method: "DELETE",
            headers: authHeaders,
        });

        if (res.ok) {
            setMessages((prev) => prev.filter((m) => m.id !== id));
        } else {
            alert("Could not delete the message.");
        }
    };

    const visiblePeople = contacts.filter(
        (c) =>
            Number(c.id) !== currentUserId &&
            `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="layout">
            <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

            <div className="main">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />

                <div className="page-content">
                    <div className="dashboardContent">
                        <div className="pageHeader">
                            <h4>Messages</h4>
                        </div>

                        <div className="messages-layout">
                            <div className="msg-sidebar">
                                <div className="msg-search">
                                    <input
                                        type="text"
                                        placeholder="Search people..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>

                                {visiblePeople.map((c, i) => {
                                    const last = lastMessageWith(c.id);
                                    return (
                                        <div
                                            key={c.id}
                                            className={`msg-convo ${selected?.id === c.id ? "active" : ""}`}
                                            onClick={() => setSelected(c)}
                                        >
                                            <div className={`emp-avatar ${COLORS[i % COLORS.length]}`}>
                                                {initials(c)}
                                            </div>
                                            <div className="msg-convo-info">
                                                <p className="msg-convo-name">
                                                    {c.firstName} {c.lastName}
                                                </p>
                                                <p className="msg-convo-preview">
                                                    {last ? last.text : "Click to start chatting"}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="msg-main">
                                {!selected ? (
                                    <div className="msg-body">
                                        <p>Select a person to start chatting</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="msg-header">
                                            <div className="emp-avatar av-purple">{initials(selected)}</div>
                                            <div>
                                                <p className="msg-header-name">
                                                    {selected.firstName} {selected.lastName}
                                                </p>
                                                <p className="msg-header-role">{formatRole(selected.role)}</p>
                                            </div>
                                        </div>

                                        <div className="msg-body">
                                            {conversation.map((m) => {
                                                const mine = Number(m.senderId) === currentUserId;
                                                return (
                                                    <div
                                                        key={m.id}
                                                        className={`msg-bubble-wrap ${mine ? "right" : "left"}`}
                                                    >
                                                        <div className={`msg-bubble ${mine ? "outgoing" : "incoming"}`}>
                                                            {m.text}
                                                        </div>
                                                        <div className={`msg-meta ${mine ? "right" : ""}`}>
                                                            <span className="msg-time">{formatTime(m.sentAt)}</span>
                                                            {mine && (
                                                                <button
                                                                    className="msg-delete-btn"
                                                                    title="Delete"
                                                                    onClick={() => deleteMessage(m.id)}
                                                                >
                                                                    <i className="bi bi-trash"></i>
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            <div ref={bottomRef} />
                                        </div>

                                        <div className="msg-input-bar">
                                            <input
                                                type="text"
                                                placeholder="Type a message..."
                                                value={text}
                                                onChange={(e) => setText(e.target.value)}
                                                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                                            />
                                            <button className="msg-send-btn" onClick={sendMessage}>
                                                <i className="bi bi-send"></i>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default WorkerMessages;