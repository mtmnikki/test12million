/**
 * Program Detail (Supabase-driven files)
 * - Purpose: Present program-specific resources from bucket "clinicalrxqfiles" using the program slug.
 * - Sections: Training, Protocols, Forms, Resources (where present).
 * - Cards remain minimal (icon, filename without extension, bookmark toggle, and Download; Play for videos).
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import ResourceCard from '../components/resources/ResourceCard';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { getProgramResourcesGrouped, ProgramSlugs, ProgramSlug } from '../services/storageCatalog';
import type { StorageFileItem } from '../services/supabaseStorage';
import { Loader2, ArrowLeft } from 'lucide-react';

interface Section {
  key: 'training' | 'protocols' | 'forms' | 'resources';
  title: string;
  items: StorageFileItem[];
}

export default function ProgramDetail() {
  const { programSlug = '' } = useParams() as { programSlug?: string };
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState<Section[]>([]);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const slug = programSlug as string;
        // Validate slug exists in bucket list (fixed known set)
        if (!ProgramSlugs.includes(slug as ProgramSlug)) {
          if (active) {
            setNotFound(true);
            setSections([]);
          }
          return;
        }
        const grouped = await getProgramResourcesGrouped(slug as ProgramSlug);
        const s: Section[] = [
          { key: 'training', title: 'Training', items: grouped.training },
          { key: 'protocols', title: 'Protocols', items: grouped.protocols },
          { key: 'forms', title: 'Forms', items: grouped.forms },
          { key: 'resources', title: 'Resources', items: grouped.resources },
        ].filter((sec) => sec.items && sec.items.length > 0);
        if (active) {
          setSections(s);
          setNotFound(false);
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to load program resources', e);
        if (active) {
          setSections([]);
          setNotFound(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [programSlug]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <section className="container mx-auto px-6 py-10">
          <Card className="max-w-3xl mx-auto">
            <CardHeader>
              <CardTitle>Program Not Found</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">
                The program you're looking for doesn't exist or may have been moved.
              </p>
              <Link to="/programs">
                <Button>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Programs
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-300 text-white">
        <div className="container mx-auto px-6 py-10">
          <Breadcrumbs
            variant="light"
            items={[
              { label: 'Dashboard', to: '/dashboard' },
              { label: 'Programs', to: '/programs' },
              { label: programSlug },
            ]}
          />
          <h1 className="mt-2 text-3xl font-bold">{programSlug}</h1>
          <p className="text-white/90">Program resources and training files</p>
        </div>
      </section>

      <section className="container mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading program files…
          </div>
        ) : sections.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-slate-600">No files found for this program.</CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {sections.map((sec) => (
              <div key={sec.key}>
                <h2 className="mb-4 text-xl font-semibold text-slate-900">{sec.title}</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {sec.items.map((item) => (
                    <ResourceCard key={item.path} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
