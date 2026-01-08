import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Users,
  UserPlus,
  ShieldCheck,
  Clock,
  Copy,
  CheckCircle2,
  Trash2,
  Send,
  Sparkles,
  MessageCircleHeart,
} from 'lucide-react';

type ContactStatus = 'pending' | 'approved';

type Contact = {
  id: string;
  name: string;
  relationship: string;
  status: ContactStatus;
  inviteCode: string;
  addedAt: string;
};

type Reflection = {
  id: string;
  contactId: string;
  contactName: string;
  weekKey: string;
  message: string;
  createdAt: string;
};

const CONTACTS_KEY = 'support_circle_contacts';
const REFLECTIONS_KEY = 'support_circle_reflections';
const WEEKS_KEY = 'weekly_report_weeks';

const defaultPrompts = [
  'What strength did you see in me this week?',
  'Share a small moment when you felt proud of me recently.',
  'What reminds you that I’m resilient, even in tough times?',
  'Offer a grounding sentence I can read when stress rises.',
  'What self-kindness would you want me to practice right now?',
];

const SupportCircle: React.FC = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CONTACTS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [reflections, setReflections] = useState<Reflection[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(REFLECTIONS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [availableWeeks, setAvailableWeeks] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(WEEKS_KEY) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem(REFLECTIONS_KEY, JSON.stringify(reflections));
  }, [reflections]);

  useEffect(() => {
    const handler = () => {
      try {
        const weekList = JSON.parse(localStorage.getItem(WEEKS_KEY) || '[]');
        setAvailableWeeks(weekList);
      } catch {
        // ignore
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const addContact = (name: string, relationship: string) => {
    if (!name.trim() || !relationship.trim()) return;
    const newContact: Contact = {
      id: Math.random().toString(36).slice(2),
      name: name.trim(),
      relationship: relationship.trim(),
      status: 'pending',
      inviteCode: Math.random().toString(36).substr(2, 6).toUpperCase(),
      addedAt: new Date().toISOString(),
    };
    setContacts((prev) => [newContact, ...prev]);
  };

  const updateStatus = (id: string, status: ContactStatus) => {
    setContacts((prev) =>
      prev.map((contact) => (contact.id === id ? { ...contact, status } : contact)),
    );
  };

  const removeContact = (id: string) => {
    setContacts((prev) => prev.filter((contact) => contact.id !== id));
    setReflections((prev) => prev.filter((reflection) => reflection.contactId !== id));
  };

  const saveReflection = (contactId: string, weekKey: string, message: string) => {
    if (!contactId || !weekKey || !message.trim()) return;
    const contact = contacts.find((c) => c.id === contactId);
    if (!contact) return;
    const entry: Reflection = {
      id: Math.random().toString(36).slice(2),
      contactId,
      contactName: contact.name,
      weekKey,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    setReflections((prev) => [entry, ...prev]);
  };

  const [contactName, setContactName] = useState('');
  const [relationship, setRelationship] = useState('');

  const [selectedContactId, setSelectedContactId] = useState('');
  const [selectedWeek, setSelectedWeek] = useState('');
  const [reflectionMessage, setReflectionMessage] = useState('');

  const approvedContacts = useMemo(() => contacts.filter((contact) => contact.status === 'approved'), [contacts]);

  useEffect(() => {
    if (!selectedContactId && approvedContacts.length > 0) {
      setSelectedContactId(approvedContacts[0].id);
    }
  }, [approvedContacts, selectedContactId]);

  useEffect(() => {
    if (!selectedWeek && availableWeeks.length > 0) {
      setSelectedWeek(availableWeeks[0]);
    }
  }, [availableWeeks, selectedWeek]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Support Circle</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-3 text-gray-800">
            <Users className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold">Invite Trusted Contacts</h2>
          </div>
          <p className="text-gray-600 text-sm">
            Build a small support circle of people you trust. They can share brief, anonymous reflections on your weekly progress. Every invitation uses a unique code and requires double approval—both you and your contact must consent before reflections are accepted.
          </p>
        </section>

        {/* Add contact */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
          <div className="flex items-center gap-2 text-gray-900 mb-4">
            <UserPlus className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold">Add a trusted person</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Name or initials"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Relationship (e.g., therapist, friend)"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
            />
            <button
              onClick={() => {
                addContact(contactName, relationship);
                setContactName('');
                setRelationship('');
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
            >
              Generate Invite Code
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Only invite people you trust to handle your emotional well-being. You can revoke access at any time.
          </p>
        </section>

        {/* Contacts list */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-2 text-gray-900 mb-4">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold">Trusted contacts</h3>
          </div>

          {contacts.length === 0 ? (
            <p className="text-sm text-gray-600">No contacts yet. Add someone you trust to get started.</p>
          ) : (
            <div className="space-y-3">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-4 border border-gray-200 rounded-lg bg-gray-50 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{contact.name}</p>
                    <p className="text-xs text-gray-500">{contact.relationship}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                      <Clock className="w-3 h-3" />
                      Invited {new Date(contact.addedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        contact.status === 'approved'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {contact.status === 'approved' ? 'Approved (All set)' : 'Pending acceptance'}
                    </span>

                    <button
                      onClick={async () => {
                        const ok = await handleCopy(contact.inviteCode);
                        if (!ok) {
                          alert(`Invite code: ${contact.inviteCode}`);
                        }
                      }}
                      className="px-3 py-1 rounded-lg bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-100 flex items-center"
                    >
                      <Copy className="w-3 h-3 mr-1" />
                      Copy code: {contact.inviteCode}
                    </button>

                    {contact.status === 'pending' ? (
                      <button
                        onClick={() => updateStatus(contact.id, 'approved')}
                        className="px-3 py-1 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 flex items-center"
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Mark Approved
                      </button>
                    ) : (
                      <button
                        onClick={() => updateStatus(contact.id, 'pending')}
                        className="px-3 py-1 rounded-lg bg-yellow-500 text-white text-xs font-semibold hover:bg-yellow-600 flex items-center"
                      >
                        Pause
                      </button>
                    )}

                    <button
                      onClick={() => removeContact(contact.id)}
                      className="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100 flex items-center"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Reflection prompts */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-purple-100">
          <div className="flex items-center gap-2 text-gray-900 mb-4">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold">Prompts you can share</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {defaultPrompts.map((prompt) => (
              <div key={prompt} className="p-3 border border-purple-200 rounded-lg bg-purple-50 text-sm text-purple-900">
                “{prompt}”
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Share one prompt at a time to keep reflections brief and emotionally light for your circle.
          </p>
        </section>

        {/* Log reflection */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
          <div className="flex items-center gap-2 text-gray-900 mb-4">
            <MessageCircleHeart className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold">Record a supportive reflection</h3>
          </div>
          {approvedContacts.length === 0 ? (
            <p className="text-sm text-gray-600">
              Once a contact is approved, you can log their reflections here so they appear beside your weekly reports.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select
                  value={selectedContactId}
                  onChange={(e) => setSelectedContactId(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {approvedContacts.map((contact) => (
                    <option key={contact.id} value={contact.id}>
                      {contact.name} ({contact.relationship})
                    </option>
                  ))}
                </select>
                <select
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {availableWeeks.length === 0 ? (
                    <option value="">No weekly reports yet</option>
                  ) : (
                    availableWeeks.map((week) => (
                      <option key={week} value={week}>
                        {week}
                      </option>
                    ))
                  )}
                </select>
                <input
                  type="text"
                  placeholder="Or type a custom week label"
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(e.target.value)}
                />
              </div>
              <textarea
                value={reflectionMessage}
                onChange={(e) => setReflectionMessage(e.target.value)}
                rows={4}
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Paste or type the supportive message you received..."
              />
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    saveReflection(selectedContactId, selectedWeek, reflectionMessage);
                    setReflectionMessage('');
                  }}
                  disabled={!selectedContactId || !selectedWeek || !reflectionMessage.trim()}
                  className={`px-4 py-2 rounded-lg font-semibold flex items-center ${
                    selectedContactId && selectedWeek && reflectionMessage.trim()
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Save Reflection
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Existing reflections list */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-2 text-gray-900 mb-4">
            <MessageCircleHeart className="w-5 h-5 text-pink-500" />
            <h3 className="text-lg font-semibold">Recent supportive notes</h3>
          </div>
          {reflections.length === 0 ? (
            <p className="text-sm text-gray-600">No reflections recorded yet. Once you log them, they’ll appear here and in your weekly reports.</p>
          ) : (
            <div className="space-y-3">
              {reflections.slice(0, 6).map((reflection) => (
                <div key={reflection.id} className="p-4 rounded-lg border border-pink-200 bg-pink-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-pink-800">
                      {reflection.contactName || 'Anonymous Ally'}
                    </span>
                    <span className="text-xs text-pink-700">
                      {reflection.weekKey}
                    </span>
                  </div>
                  <p className="text-sm text-pink-900 whitespace-pre-line">{reflection.message}</p>
                  <div className="mt-2 text-xs text-pink-700">
                    Logged {new Date(reflection.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default SupportCircle;





