import { useState } from 'react';
import Base from './components/Base';
import Aniversariantes from './components/Aniversariantes';
import Irradiacao from './components/Irradiacao';
import Atendimentos from './components/Atendimentos';
import QuantidadeAtendimentos from './components/QuantidadeAtendimentos';
import ListaPorta from './components/ListaPorta';
import ListaHerman from './components/ListaHerman';
import ListaContato from './components/ListaContato';
import Visitas from './components/Visitas';
import { Home, Calendar, Radio, BarChart, TrendingUp, Clipboard, ClipboardList, Users, MapPin } from 'lucide-react';

type Tab =
  | 'base'
  | 'aniversariantes'
  | 'irradiacao'
  | 'atendimentos'
  | 'quantidade'
  | 'lista-porta'
  | 'lista-herman'
  | 'lista-contato'
  | 'visitas';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('base');

  const tabs = [
    { id: 'base' as Tab, name: 'Base', icon: Home },
    { id: 'aniversariantes' as Tab, name: 'Aniversariantes', icon: Calendar },
    { id: 'irradiacao' as Tab, name: 'Irradiação', icon: Radio },
    { id: 'atendimentos' as Tab, name: 'Atendimentos', icon: BarChart },
    { id: 'quantidade' as Tab, name: 'Quantidade', icon: TrendingUp },
    { id: 'lista-porta' as Tab, name: 'Lista Porta', icon: Clipboard },
    { id: 'lista-herman' as Tab, name: 'Lista Herman', icon: ClipboardList },
    { id: 'lista-contato' as Tab, name: 'Lista Contato', icon: Users },
    { id: 'visitas' as Tab, name: 'Visitas', icon: MapPin },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'base':
        return <Base />;
      case 'aniversariantes':
        return <Aniversariantes />;
      case 'irradiacao':
        return <Irradiacao />;
      case 'atendimentos':
        return <Atendimentos />;
      case 'quantidade':
        return <QuantidadeAtendimentos />;
      case 'lista-porta':
        return <ListaPorta />;
      case 'lista-herman':
        return <ListaHerman />;
      case 'lista-contato':
        return <ListaContato />;
      case 'visitas':
        return <Visitas />;
      default:
        return <Base />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <h1 className="text-3xl font-bold text-gray-900">Sistema de Gerenciamento</h1>
            <p className="text-sm text-gray-600 mt-1">Gestão Completa de Pacientes e Atendimentos</p>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto py-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon size={18} />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{renderContent()}</main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            Sistema de Gerenciamento de Pacientes - Capacidade para 2000+ registros
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
