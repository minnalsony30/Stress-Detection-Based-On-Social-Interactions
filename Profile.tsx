import React from 'react';
import { User } from '../types/User';

interface ProfileProps {
  user: User;
}

const Profile: React.FC<ProfileProps> = ({ user }) => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>
      <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Name</p>
            <p className="font-medium">{[user.firstName, user.lastName].filter(Boolean).join(' ') || (user as any).name || user.email}</p>
          </div>
          <div>
            <p className="text-gray-500">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-gray-500">Age</p>
            <p className="font-medium">{user.age}</p>
          </div>
          <div>
            <p className="text-gray-500">Gender</p>
            <p className="font-medium">{user.gender}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;


