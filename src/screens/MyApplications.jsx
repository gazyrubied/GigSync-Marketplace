import React from 'react';
import GigFeed from '../components/GigFeed'; 

export default function MyApplications() {
  return (
    <div>
      <GigFeed mode="artist-managed" />
    </div>
  );
}