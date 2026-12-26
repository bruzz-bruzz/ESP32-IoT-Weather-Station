import React from 'react';
import STLViewer from '../components/STLViewer/STLViewer';
import { Link } from 'react-router-dom';

const ModelsPage: React.FC = () => {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#edf4f1] via-[#f8faf6] to-[#e7f0ed] px-3 py-9 font-sans text-[#173042] sm:px-5 sm:py-16">
      <section className="mx-auto w-full max-w-[1180px]">
        <Link to="/" className="text-[#19706a] hover:underline mb-4 inline-block">
          &larr; Back to Dashboard
        </Link>
        <h1 className="font-serif text-[clamp(2.2rem,5vw,3rem)] font-semibold leading-none text-[#173042] mb-10">
          3D Models
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl border border-[#d7e2dd] shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Case</h2>
            <STLViewer url="/models/Case.stl" />
          </div>
          <div className="bg-white p-6 rounded-xl border border-[#d7e2dd] shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Cover</h2>
            <STLViewer url="/models/Cover.stl" />
          </div>
        </div>
      </section>
    </main>
  );
};

export default ModelsPage;
