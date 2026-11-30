import api from '../../../services/api';

import { useEffect, useState } from 'react';

import JobCard from '../../../shared/components/JobCard';
import RemoveJobModal from "../../../shared/components/DeleteJobModal";
import { Send } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../../shared/components/PageHeader";
import EmptyState from "../../../shared/components/EmptyState";


export default function AppliedJobs() {

  const [appliedJobs, setAppliedJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const [showRemoveModal, setShowRemoveModal] = useState(false);

  const modalTitle = "Tem certeza que deseja remover a candidatura de";

  useEffect(() => {
    const fetchAppliedJobs = async () => {
      try {
        const response = await api.get('/vagas/minhasVagas');

        const filteredJobs = response.data.filter(
          job => Number(job.flag_status) !== 1
        );

        setAppliedJobs(filteredJobs);
      } catch (error) {
        setError(error.response?.data?.message || "Não foi possível carregar suas candidaturas.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAppliedJobs();
  }, []);

  const openRemoveModal = (job) => {
    setSelectedJob(job);
    setShowRemoveModal(true);
  };

  const closeRemoveModal = () => {
    setShowRemoveModal(false);
    setSelectedJob(null);
  };

  const handleRemoveAplication = async () => {
    if (!selectedJob) return;

    const applicationId = selectedJob.idvagas_aplicadas;

    if (applicationId == null) {
      console.error("Candidatura sem idvagas_aplicadas:", selectedJob);
      return;
    }

    try {
      setIsRemoving(true);
      await api.delete(`/vagas/minhasVagas/removerCandidatura/${applicationId}`);
      setAppliedJobs((prev) =>
        prev.filter((job) => job.idvagas_aplicadas !== applicationId)
      );
      closeRemoveModal();
    } catch (error) {
      console.error(error);
    } finally {
      setIsRemoving(false);
    }

  }

  return (
    <>
      <div className="page-stack">
        <PageHeader eyebrow="Sua jornada profissional" title="Minhas candidaturas" description="Acompanhe as oportunidades para as quais você se candidatou e os próximos passos.">
          <Link to="/dashboard" className="btn-secondary">Explorar oportunidades</Link>
        </PageHeader>
        {isLoading ? <p role="status" className="surface p-6 text-sm text-slate-500">Carregando candidaturas...</p> : error ? <p role="alert" className="surface p-6 text-sm text-rose-600">
          {error}
        </p> : appliedJobs.length === 0 ? <EmptyState icon={Send} title="Seu talento merece uma oportunidade" description="Explore as vagas e envie sua primeira candidatura. Você poderá acompanhar cada etapa por aqui.">
          <Link to="/dashboard" className="btn-primary">Encontrar meu próximo projeto</Link>
        </EmptyState> : <div className="job-grid">
        {appliedJobs.map((job) => (
          <JobCard
            key={job.id_vagas}
            job={job}
            onRemoveAplication={openRemoveModal}
          />
        ))}
        </div>}
      </div>

      <RemoveJobModal
        isOpen={showRemoveModal}
        job={selectedJob}
        onClose={closeRemoveModal}
        onConfirm={handleRemoveAplication}
        isDeleting={isRemoving}
        title={modalTitle}
        btnName={{
          name1: "Removendo...",
          name2: "Remover"
        }}
      />
    </>
  );
}
