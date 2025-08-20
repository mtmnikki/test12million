/**
 * Resources page (Supabase-driven)
 * - Purpose: Unified Resource Library listing from Supabase bucket "clinicalrxqfiles".
 * - Uses your exact folder structure. No tags displayed.
 * - Cards show: icon, filename (extension removed), bookmark toggle, Download button (and Play for videos).
 */

import React, { useEffect, useMemo, useState } from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import ResourceCard from '../components/resources/ResourceCard';
import { getAllResources, getGlobalCategory, ProgramSlugs, ProgramSlug } from '../services/storageCatalog';
import type { StorageFileItem } from '../services/supabaseStorage';
import { Loader2, Search } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';

type TabKey = 'all' | 'handouts' | 'guidelines' | 'billing' | 'program';

export default function Resources() {
  const [tab, setTab] = useState<TabKey>('all');
  const [program, setProgram] = useState<ProgramSlug>('mtmthefuturetoday');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<StorageFileItem[]>([]);
  const [loading, setLoading] = useState(true);

  /** Load resources based on current tab/program */
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        let data: StorageFileItem[] = [];
        if (tab === 'all') {
          // All = union of global categories + the selected program to keep it performant
          data = await getAllResources({ includeProgram: program });
        } else if (tab === 'handouts' || tab === 'guidelines' || tab === 'billing') {
          data = await getGlobalCategory(tab);
        } else if (tab === 'program') {
          // Program-only view
          data = await getAllResources({ includeProgram: program });
        }
        if (active) setItems(data);
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to load resources', e);
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [tab, program]);

  /** Client-side filter by q */
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((it) => it.title.toLowerCase().includes(s) || it.filename.toLowerCase().includes(s));
  }, [items, q]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <section className="bg-white border-b">
        <div className="container mx-auto px-6 py-6">
          <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Resource Library' }]} />
          <h1 className="mt-2 text-2xl font-bold text-slate-900">ClinicalRxQ Resource Library</h1>
          <p className="text-slate-600">Browse and download files from your library.</p>
        </div>
      </section>

      {/* Controls */}
      <section className="bg-white">
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              {(['all', 'handouts', 'guidelines', 'billing', 'program'] as TabKey[]).map((t) => (
                <Button
                  key={t}
                  variant={tab === t ? 'default' : 'outline'}
                  onClick={() => setTab(t)}
                  className={tab === t ? '' : 'bg-white'}
                >
                  {t === 'all' ? 'All Resources' : t === 'program' ? 'Program' : t[0].toUpperCase() + t.slice(1)}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by filename…"
                  className="w-64 rounded-md border border-slate-200 pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </div>
              {tab === 'all' || tab === 'program' ? (
                <select
                  value={program}
                  onChange={(e) => setProgram(e.target.value as ProgramSlug)}
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white"
                  aria-label="Select program"
                >
                  {ProgramSlugs.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* List */}
      <section className="py-6">
        <div className="container mx-auto px-6">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-600">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Loading files…
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((f) => (
                <ResourceCard key={f.path} item={f} />
              ))}
              {!filtered.length ? (
                <Card>
                  <CardContent className="p-6 text-slate-600">No files match your search or filters.</CardContent>
                </Card>
              ) : null}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
