import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { Loader2 } from 'lucide-react';

const firebaseConfig = {
  apiKey: "AIzaSyBPxjkm-GAqIJFt80rP2igwz-T6RIt1e40",
  authDomain: "mis-notas-web-756e0.firebaseapp.com",
  projectId: "mis-notas-web-756e0",
  storageBucket: "mis-notas-web-756e0.appspot.com",
  messagingSenderId: "281781573347",
  appId: "1:281781573347:web:bc5eaee5565bd6dee457d6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export default function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [specs, setSpecs] = useState({ procesador: '', ram: '', almacenamiento: '', grafica: '', perifericos: '', sistema: '', nota: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    signInAnonymously(auth).catch(console.error);
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    const content = `Procesador: ${specs.procesador}\nMemoria RAM: ${specs.ram}\nAlmacenamiento: ${specs.almacenamiento}\nGráfica: ${specs.grafica}\nPeriféricos: ${specs.perifericos}\nSistema: ${specs.sistema}\n\nNota: ${specs.nota}`;
    try {
      await addDoc(collection(db, 'posts'), { title, content, createdAt: new Date().toISOString() });
      setTitle('');
      setSpecs({ procesador: '', ram: '', almacenamiento: '', grafica: '', perifericos: '', sistema: '', nota: '' });
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4">
      <main className="max-w-3xl mx-auto pt-10">
        <header className="flex flex-col items-center mb-8 gap-4">
          <img src="https://www.liceolaportada.cl/wp-content/uploads/Tiburon-a22.png" className="w-24 h-24 object-contain rounded-full border-4 border-blue-500 shadow-lg bg-white" alt="Logo" />
          <h1 className="text-4xl font-bold">Notas</h1>
        </header>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 mb-8">
          <input className="w-full mb-4 p-3 rounded bg-slate-50 border outline-none font-bold" placeholder="Modelo del equipo" value={title} onChange={(e) => setTitle(e.target.value)} />
          {Object.keys(specs).map((key) => (
            <div key={key} className="flex items-center gap-2 mb-2">
              <span className="w-40 font-semibold text-sm capitalize">{key}:</span>
              <input className="flex-1 p-2 rounded bg-slate-50 border outline-none" value={specs[key]} onChange={(e) => setSpecs({...specs, [key]: e.target.value})} />
            </div>
          ))}
          <button type="submit" disabled={loading} className="w-full mt-4 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700">{loading ? 'Cargando...' : 'Publicar'}</button>
        </form>
        <div className="space-y-4">
          {posts.map((p) => (
            <div key={p.id} className="p-4 bg-white border rounded-lg">
              <div className="text-xs text-slate-400 font-mono">{p.createdAt ? new Date(p.createdAt).toLocaleString('es-CL') : ''}</div>
              <h2 className="font-bold text-lg border-b pb-2 mb-2">{p.title}</h2>
              <p className="whitespace-pre-line">{p.content}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}