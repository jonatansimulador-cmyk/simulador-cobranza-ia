import React, { useState, useEffect, useCallback } from 'react';
import type { Client, ClientType, Message, CallLog, Account } from './types';
import { clientesBanco, clientesDupree, clientesNatura, clientesAuna } from './data/clients';
import InformationCard from './components/InformationCard';
import ContactCard from './components/ContactCard';
import AccountDetails from './components/AccountDetails';
import HistoryTable from './components/HistoryTable';
import ChatDrawer from './components/ChatDrawer';
import FeedbackModal from './components/FeedbackModal';
import { generateFeedback } from './services/apiService';

const clientDataMap: Record<ClientType, Client[]> = {
  banco: clientesBanco,
  dupree: clientesDupree,
  natura: clientesNatura,
  auna: clientesAuna,
};

export default function App() {
  const [clientType, setClientType] = useState<ClientType>('banco');
  const [clientIndex, setClientIndex] = useState(0);
  const [currentClient, setCurrentClient] = useState<Client | null>(null);
  
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  
  const [conversation, setConversation] = useState<Message[]>([]);
  const [isConversationLocked, setConversationLocked] = useState(false);
  
  const [callHistory, setCallHistory] = useState<CallLog[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);

  useEffect(() => {
    setCurrentClient(clientDataMap[clientType][clientIndex]);
  }, [clientType, clientIndex]);

  const handleClientTypeChange = (newType: ClientType) => {
    setClientType(newType);
    setClientIndex(0);
    resetConversation();
  };

  const resetConversation = useCallback(() => {
    setConversation([]);
    setConversationLocked(false);
    setFeedback(null);
    setDrawerOpen(false);
    setModalOpen(false);
  }, []);

  const handleNewCall = useCallback(() => {
    const clientList = clientDataMap[clientType];
    setClientIndex((prevIndex) => (prevIndex + 1) % clientList.length);
    resetConversation();
  }, [clientType, resetConversation]);

  const handleAddCallLog = (log: Omit<CallLog, 'clientName'>) => {
    if (currentClient) {
      const newLog: CallLog = {
        ...log,
        clientName: currentClient.rz,
      };
      setCallHistory(prev => [...prev, newLog]);
    }
  };
  
  const handleGenerateFeedback = async () => {
    if (conversation.length < 2) {
      alert('Debes tener al menos un intercambio en la conversación para generar feedback.');
      return;
    }
    setModalOpen(true);
    if (feedback) return;

    setIsLoadingFeedback(true);
    try {
      const feedbackText = await generateFeedback(conversation, currentClient?.cuenta as Account);
      setFeedback(feedbackText);
    } catch (error) {
      console.error("Error generating feedback:", error);
      setFeedback("Error al generar el feedback. Por favor, intenta de nuevo.");
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  if (!currentClient) {
    return <div className="flex items-center justify-center h-screen bg-gray-100">Cargando...</div>;
  }

  return (
    <div className="bg-[#f5f6fb] min-h-screen text-[#1f2937]">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <header className="mb-4">
          <h1 className="text-3xl font-bold text-[#111827]">Panel de Cobranza</h1>
          <p className="text-gray-500">Simulador de Voz con IA para Asesores</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <InformationCard
              client={currentClient}
              clientType={clientType}
              onClientTypeChange={handleClientTypeChange}
              isConversationActive={conversation.length > 0 && !isConversationLocked}
            />
          </div>
          <div className="lg:col-span-3 flex flex-col gap-6">
            <ContactCard
              onAddCallLog={handleAddCallLog}
              onNewCall={handleNewCall}
              onViewConversation={() => setDrawerOpen(true)}
              onViewFeedback={handleGenerateFeedback}
              isConversationStarted={conversation.length > 0}
            />
          </div>
          
          <div className="lg:col-span-5">
            <AccountDetails account={currentClient.cuenta} />
          </div>

          <div className="lg:col-span-5">
             <HistoryTable history={callHistory} />
          </div>
        </main>
      </div>

      <ChatDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        conversation={conversation}
        setConversation={setConversation}
        isLocked={isConversationLocked}
        setLocked={setConversationLocked}
        clientType={clientType}
        clientName={currentClient.rz}
      />

      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        feedback={feedback}
        isLoading={isLoadingFeedback}
      />
    </div>
  );
}