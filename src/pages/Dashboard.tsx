import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { APP_IDS } from '@/types/app';
import type { Briefe, Uebungen, Loesungen } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BookOpen, FileEdit, CheckCircle2, Plus, Loader2, AlertCircle, BookMarked } from 'lucide-react';

interface DashboardData {
  briefe: Briefe[];
  uebungen: Uebungen[];
  loesungen: Loesungen[];
}

// Übungstyp-Labels für bessere Lesbarkeit
const UEBUNG_TYP_LABELS = {
  'verstaendnisfrage': 'Verständnisfrage',
  'uebersetzung': 'Übersetzung',
  'diskussion': 'Diskussion',
  'freitext': 'Freitext'
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State für neue Übung
  const [formData, setFormData] = useState({
    uebung_brief: '',
    uebung_typ: '' as 'verstaendnisfrage' | 'uebersetzung' | 'diskussion' | 'freitext' | '',
    uebung_text: '',
    uebung_hinweis: ''
  });

  // Daten laden
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [briefe, uebungen, loesungen] = await Promise.all([
        LivingAppsService.getBriefe(),
        LivingAppsService.getUebungen(),
        LivingAppsService.getLoesungen()
      ]);

      setData({ briefe, uebungen, loesungen });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  };

  // Neue Übung erstellen
  const handleCreateUebung = async () => {
    if (!formData.uebung_brief || !formData.uebung_typ || !formData.uebung_text) {
      alert('Bitte fülle alle Pflichtfelder aus!');
      return;
    }

    try {
      setSubmitting(true);

      // applookup-URL für Brief erstellen
      const briefUrl = createRecordUrl(APP_IDS.BRIEFE, formData.uebung_brief);

      await LivingAppsService.createUebungenEntry({
        uebung_brief: briefUrl,
        uebung_typ: formData.uebung_typ,
        uebung_text: formData.uebung_text,
        uebung_hinweis: formData.uebung_hinweis || undefined
      });

      // Erfolgreich - Dialog schließen und Daten neu laden
      setDialogOpen(false);
      setFormData({
        uebung_brief: '',
        uebung_typ: '',
        uebung_text: '',
        uebung_hinweis: ''
      });
      await loadData();
    } catch (err) {
      alert('Fehler beim Erstellen der Übung: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    } finally {
      setSubmitting(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
          <p className="text-slate-600">Lade Daten...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Card className="max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <CardTitle className="text-red-600">Fehler</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-700">{error || 'Daten konnten nicht geladen werden'}</p>
            <Button onClick={loadData} variant="outline" className="w-full">
              Erneut versuchen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Statistiken berechnen
  const totalBriefe = data.briefe.length;
  const totalUebungen = data.uebungen.length;
  const totalLoesungen = data.loesungen.length;

  // Übungen ohne Lösung
  const loesungenUebungIds = new Set(
    data.loesungen
      .map(l => extractRecordId(l.fields.loesung_uebung))
      .filter(Boolean)
  );
  const uebungenOhneLoesung = data.uebungen.filter(u => !loesungenUebungIds.has(u.record_id));

  // Briefe mit Übungen verknüpfen
  const briefeMap = new Map(data.briefe.map(b => [b.record_id, b]));
  const uebungenNachBrief = new Map<string, Uebungen[]>();

  data.uebungen.forEach(uebung => {
    const briefId = extractRecordId(uebung.fields.uebung_brief);
    if (!briefId) return;

    if (!uebungenNachBrief.has(briefId)) {
      uebungenNachBrief.set(briefId, []);
    }
    uebungenNachBrief.get(briefId)!.push(uebung);
  });

  // Übungstypen-Verteilung
  const typVerteilung = data.uebungen.reduce((acc, u) => {
    const typ = u.fields.uebung_typ || 'unbekannt';
    acc[typ] = (acc[typ] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <BookMarked className="w-10 h-10 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Seneca Übungsheft</h1>
              <p className="text-slate-600">Verwaltung von Briefen, Übungen und Lösungen</p>
            </div>
          </div>

          {/* Hauptaktion: Neue Übung erstellen */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-5 h-5 mr-2" />
                Neue Übung
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neue Übung erstellen</DialogTitle>
                <DialogDescription>
                  Erstelle eine neue Übung und ordne sie einem Brief zu.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {/* Brief auswählen */}
                <div className="space-y-2">
                  <Label htmlFor="uebung_brief">Zugehöriger Brief *</Label>
                  <Select
                    value={formData.uebung_brief}
                    onValueChange={(value) => setFormData({ ...formData, uebung_brief: value })}
                  >
                    <SelectTrigger id="uebung_brief">
                      <SelectValue placeholder="Brief auswählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      {data.briefe
                        .sort((a, b) => (a.fields.brief_nummer || 0) - (b.fields.brief_nummer || 0))
                        .map(brief => (
                          <SelectItem key={brief.record_id} value={brief.record_id}>
                            Brief {brief.fields.brief_nummer || '?'}: {brief.fields.brief_titel || 'Ohne Titel'}
                          </SelectItem>
                        ))
                      }
                    </SelectContent>
                  </Select>
                </div>

                {/* Übungstyp */}
                <div className="space-y-2">
                  <Label htmlFor="uebung_typ">Übungstyp *</Label>
                  <Select
                    value={formData.uebung_typ}
                    onValueChange={(value) => setFormData({ ...formData, uebung_typ: value as any })}
                  >
                    <SelectTrigger id="uebung_typ">
                      <SelectValue placeholder="Typ auswählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="verstaendnisfrage">Verständnisfrage</SelectItem>
                      <SelectItem value="uebersetzung">Übersetzung</SelectItem>
                      <SelectItem value="diskussion">Diskussion</SelectItem>
                      <SelectItem value="freitext">Freitext</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Übungstext */}
                <div className="space-y-2">
                  <Label htmlFor="uebung_text">Übungstext *</Label>
                  <Textarea
                    id="uebung_text"
                    value={formData.uebung_text}
                    onChange={(e) => setFormData({ ...formData, uebung_text: e.target.value })}
                    placeholder="Gib hier die Übungsaufgabe ein..."
                    rows={6}
                    className="resize-none"
                  />
                </div>

                {/* Hinweis (optional) */}
                <div className="space-y-2">
                  <Label htmlFor="uebung_hinweis">Hinweis (optional)</Label>
                  <Textarea
                    id="uebung_hinweis"
                    value={formData.uebung_hinweis}
                    onChange={(e) => setFormData({ ...formData, uebung_hinweis: e.target.value })}
                    placeholder="Zusätzliche Hinweise zur Übung..."
                    rows={3}
                    className="resize-none"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
                  Abbrechen
                </Button>
                <Button onClick={handleCreateUebung} disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Wird erstellt...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Übung erstellen
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Briefe */}
          <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Briefe</CardTitle>
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{totalBriefe}</div>
              <p className="text-xs text-slate-500 mt-1">Senecas Briefe</p>
            </CardContent>
          </Card>

          {/* Übungen */}
          <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Übungen</CardTitle>
                <FileEdit className="w-5 h-5 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{totalUebungen}</div>
              <p className="text-xs text-slate-500 mt-1">Aufgaben insgesamt</p>
            </CardContent>
          </Card>

          {/* Lösungen */}
          <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Lösungen</CardTitle>
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{totalLoesungen}</div>
              <p className="text-xs text-slate-500 mt-1">Musterantworten</p>
            </CardContent>
          </Card>

          {/* Offene Übungen */}
          <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-600">Ohne Lösung</CardTitle>
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{uebungenOhneLoesung.length}</div>
              <p className="text-xs text-slate-500 mt-1">
                {totalUebungen > 0
                  ? `${Math.round((uebungenOhneLoesung.length / totalUebungen) * 100)}% offen`
                  : 'Keine Übungen'
                }
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Übungstypen-Verteilung */}
        <Card>
          <CardHeader>
            <CardTitle>Übungstypen-Verteilung</CardTitle>
            <CardDescription>Anzahl der Übungen nach Typ</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(typVerteilung).map(([typ, anzahl]) => (
                <div key={typ} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="text-2xl font-bold text-slate-900">{anzahl}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    {UEBUNG_TYP_LABELS[typ as keyof typeof UEBUNG_TYP_LABELS] || typ}
                  </div>
                  <div className="text-xs text-slate-500 mt-2">
                    {totalUebungen > 0 ? Math.round((anzahl / totalUebungen) * 100) : 0}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Briefe mit Übungen */}
        <Card>
          <CardHeader>
            <CardTitle>Briefe und ihre Übungen</CardTitle>
            <CardDescription>Übersicht aller Briefe mit zugeordneten Aufgaben</CardDescription>
          </CardHeader>
          <CardContent>
            {totalBriefe === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>Noch keine Briefe vorhanden</p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.briefe
                  .sort((a, b) => (a.fields.brief_nummer || 0) - (b.fields.brief_nummer || 0))
                  .map(brief => {
                    const uebungen = uebungenNachBrief.get(brief.record_id) || [];
                    const hasUebungen = uebungen.length > 0;

                    return (
                      <div
                        key={brief.record_id}
                        className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-slate-900">
                                Brief {brief.fields.brief_nummer || '?'}
                              </h3>
                              <Badge variant={hasUebungen ? "default" : "secondary"}>
                                {uebungen.length} Übung{uebungen.length !== 1 ? 'en' : ''}
                              </Badge>
                            </div>
                            <p className="text-slate-700 font-medium">
                              {brief.fields.brief_titel || 'Ohne Titel'}
                            </p>
                            {brief.fields.brief_kommentar && (
                              <p className="text-sm text-slate-500 mt-2">
                                {brief.fields.brief_kommentar}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Übungen zu diesem Brief */}
                        {hasUebungen && (
                          <div className="mt-4 space-y-2">
                            {uebungen.map(uebung => {
                              const hatLoesung = loesungenUebungIds.has(uebung.record_id);

                              return (
                                <div
                                  key={uebung.record_id}
                                  className="pl-4 py-3 border-l-2 border-slate-200 bg-slate-50 rounded-r"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1">
                                        <Badge variant="outline" className="text-xs">
                                          {UEBUNG_TYP_LABELS[uebung.fields.uebung_typ as keyof typeof UEBUNG_TYP_LABELS] || uebung.fields.uebung_typ}
                                        </Badge>
                                        {hatLoesung && (
                                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                                        )}
                                      </div>
                                      <p className="text-sm text-slate-700 line-clamp-2">
                                        {uebung.fields.uebung_text}
                                      </p>
                                      {uebung.fields.uebung_hinweis && (
                                        <p className="text-xs text-slate-500 mt-1 italic">
                                          Hinweis: {uebung.fields.uebung_hinweis}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                }
              </div>
            )}
          </CardContent>
        </Card>

        {/* Übungen ohne Lösung - Warnung */}
        {uebungenOhneLoesung.length > 0 && (
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <CardTitle className="text-orange-900">Übungen ohne Lösung</CardTitle>
              </div>
              <CardDescription className="text-orange-700">
                Folgende Übungen haben noch keine Musterlösung
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {uebungenOhneLoesung.slice(0, 10).map(uebung => {
                  const briefId = extractRecordId(uebung.fields.uebung_brief);
                  const brief = briefId ? briefeMap.get(briefId) : null;

                  return (
                    <div
                      key={uebung.record_id}
                      className="p-3 bg-white rounded border border-orange-200"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {brief && (
                              <span className="text-sm font-medium text-slate-700">
                                Brief {brief.fields.brief_nummer}
                              </span>
                            )}
                            <Badge variant="outline" className="text-xs">
                              {UEBUNG_TYP_LABELS[uebung.fields.uebung_typ as keyof typeof UEBUNG_TYP_LABELS] || uebung.fields.uebung_typ}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-2">
                            {uebung.fields.uebung_text}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {uebungenOhneLoesung.length > 10 && (
                  <p className="text-sm text-orange-700 text-center pt-2">
                    ... und {uebungenOhneLoesung.length - 10} weitere
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
