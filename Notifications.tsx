import React from 'react';

const Notifications: React.FC = () => {
  const items = [
    { id: 1, title: 'Daily check-in reminder', time: 'Today, 9:00 AM' },
    { id: 2, title: 'New resource: Mindful breathing', time: 'Yesterday, 5:30 PM' },
  ];
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Notifications</h1>
      <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
        <ul className="divide-y">
          {items.map((n) => (
            <li key={n.id} className="py-3 flex items-center justify-between">
              <span className="text-gray-800 text-sm">{n.title}</span>
              <span className="text-xs text-gray-500">{n.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Notifications;


