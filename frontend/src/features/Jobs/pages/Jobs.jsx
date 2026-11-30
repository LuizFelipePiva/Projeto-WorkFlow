import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../../../services/api";
import { requestChat } from "../../../services/chatSocket";
import ConfirmActionModal from "../../../shared/components/ConfirmActionModal";
import CompleteJobModal from "../components/CompleteJobModal";
import DeleteJobModal from "../../../shared/components/DeleteJobModal";
import EditJobModal from "../components/EditJobModal";
import JobCard from "../../../shared/components/JobCard";

import CandidatesModal from "../components/CandidatesModal";
import { BriefcaseBusiness, Plus } from "lucide-react";
import PageHeader from "../../../shared/components/PageHeader";
import EmptyState from "../../../shared/components/EmptyState";
import { getJobStatus } from "../../../shared/utils/jobStatus";

export default function Jobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showCandidatesModal, setShowCandidatesModal] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);
  const [candidatesError, setCandidatesError] = useState("");

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showRecuseCandidateModal, setShowRecuseCandidateModal] = useState(false);
  const [showAproveCandidateModal, setShowAproveCandidateModal] = useState(false);
  const [isUpdatingCandidate, setIsUpdatingCandidate] = useState(false);
  const [showCompleteJobModal, setShowCompleteJobModal] = useState(false);
  const [isCompletingJob, setIsCompletingJob] = useState(false);
  const expiredJobsCount = jobs.filter((job) => getJobStatus(job).isExpired).length;
  const openJobsCount = jobs.filter((job) => getJobStatus(job).isInProgress).length;

  useEffect(() => {
    const getMyJobs = async () => {
      try {
        const response = await api.get("/jobs/myJobs");
        setJobs(response.data);
      } catch (error) {
        setError(error.response?.data?.message || "Não foi possível carregar suas vagas.");
      } finally {
        setIsLoading(false);
      }
    };

    getMyJobs();
  }, []);

  const openDeleteModal = (job) => {
    setSelectedJob(job);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedJob(null);
  };

  const openEditModal = (job) => {
    setSelectedJob(job);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedJob(null);
  };

  const handleDelete = async () => {
    if (!selectedJob) return;

    try {
      setIsDeleting(true);
      const response = await api.delete(`/jobs/${selectedJob.id_vagas}`);
      setJobs((prev) =>
        prev.filter((job) => job.id_vagas !== selectedJob.id_vagas)
      );
      closeDeleteModal();
      toast.success(response.data?.message || "Vaga excluída com sucesso.");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Não foi possível excluir a vaga.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = async (formData) => {
    if (!selectedJob) return;

    try {
      setIsEditing(true);
      await api.put(`/jobs/${selectedJob.id_vagas}`, { formData });
      setJobs((prev) =>
        prev.map((job) =>
          job.id_vagas === selectedJob.id_vagas ? { ...job, ...formData } : job
        )
      );
      closeEditModal();
    } catch (error) {
      console.error("Erro ao editar vaga:", error);
    } finally {
      setIsEditing(false);
    }
  };

  const openCandidatesModal = async (job) => {
    setSelectedJob(job);
    setShowCandidatesModal(true);
    setCandidates([]);
    setCandidatesError("");

    try {
      setIsLoadingCandidates(true);
      const response = await api.get(`/jobs/${job.id_vagas}/candidates`);
      setCandidates(response.data);
    } catch (error) {
      setCandidatesError(error.response?.data?.message || "Erro ao buscar candidatos");
    } finally {
      setIsLoadingCandidates(false);
    }
  };

  const closeCandidatesModal = () => {
    setShowCandidatesModal(false);
    setSelectedJob(null);
    setSelectedCandidate(null);
    setShowRecuseCandidateModal(false);
    setShowAproveCandidateModal(false);
    setCandidates([]);
    setCandidatesError("");
  };

  const openRecuseCandidateModal = (candidate) => {
    setSelectedCandidate(candidate);
    setShowRecuseCandidateModal(true);
  };

  const openAproveCandidateModal = (candidate) => {
    setSelectedCandidate(candidate);
    setShowAproveCandidateModal(true);
  };

  const closeRecuseCandidateModal = () => {
    setSelectedCandidate(null);
    setShowRecuseCandidateModal(false);
  };

  const closeAproveCandidateModal = () => {
    setSelectedCandidate(null);
    setShowAproveCandidateModal(false);
  };

  const updateSelectedCandidateStatus = async (statusValue) => {
    if (!selectedJob || !selectedCandidate) return;

    const applicationId = selectedCandidate.idvagas_aplicadas;

    if (applicationId == null) {
      console.error("Candidato sem idvagas_aplicadas:", selectedCandidate);
      return;
    }

    const statusLabel = statusValue === 0 ? "Recusado" : "Aprovado";

    try {
      setIsUpdatingCandidate(true);
      setCandidatesError("");

      await api.patch(
        `/jobs/${selectedJob.id_vagas}/candidates/${applicationId}/status`,
        { flag_pendencia: statusValue }
      );

      setCandidates((prev) =>
        prev.map((candidate) => {
          if (candidate.idvagas_aplicadas === applicationId) {
            
            return { ...candidate, flag_pendencia: statusLabel };
          }
          

          if (statusValue === 2) {
            return { ...candidate, flag_pendencia: "Recusado" };
          }

          return candidate;
        })
      );

      if (statusValue === 2) {
        setJobs((prev) =>
          prev.map((job) =>
            job.id_vagas === selectedJob.id_vagas
              ? { ...job, usuario_selecionado: selectedCandidate.user_id }
              : job
          )
        );
      }

      if (statusValue === 0) {
        closeRecuseCandidateModal();
      } else {
        closeAproveCandidateModal();
      }
    } catch (error) {
      setCandidatesError(error.response?.data?.message || "Erro ao atualizar candidato");
    } finally {
      setIsUpdatingCandidate(false);
    }
  };

  const handleRecuseCandidate = () => updateSelectedCandidateStatus(0);

  const handleAproveCandidate = () => updateSelectedCandidateStatus(2);

  const handleOpenCandidateChat = async (candidate) => {
    if (!selectedJob) return;

    try {
      const response = await requestChat("chat:conversations:create", {
        id_vaga_conversa: selectedJob.id_vagas,
        id_user_freelancer_conversa: candidate.user_id,
      });

      const conversationId = response.id_conversa;

      if (!conversationId) {
        setCandidatesError("Não foi possível abrir o chat");
        return;
      }

      navigate(`/chat?conversation=${conversationId}`);
    } catch (error) {
      setCandidatesError(error.message || "Erro ao abrir chat");
    }
  };

  const openCompleteJobModal = (job) => {
    setSelectedJob(job);
    setShowCompleteJobModal(true);
  };

  const closeCompleteJobModal = () => {
    setShowCompleteJobModal(false);
    setSelectedJob(null);
  };

  const handleCompleteJob = async (rating) => {
    if (!selectedJob) return;

    try {
      setIsCompletingJob(true);
      await api.patch(`/jobs/${selectedJob.id_vagas}/complete`, {
        nota_avaliacao: rating,
      });

      setJobs((prev) =>
        prev.map((job) =>
          job.id_vagas === selectedJob.id_vagas
            ? { ...job, flag_status: 1, nota_avaliacao: rating }
            : job
        )
      );

      closeCompleteJobModal();
    } catch (error) {
      console.error("Erro ao concluir vaga:", error);
    } finally {
      setIsCompletingJob(false);
    }
  };


  return (
    <>
      <div className="page-stack pb-4">
        <PageHeader eyebrow="Gestão de oportunidades" title="Minhas vagas" description="Acompanhe seus projetos, conheça os candidatos e encontre a pessoa certa.">
          <button type="button" onClick={() => navigate("/jobs/create")} className="btn-primary"><Plus size={17} />Publicar vaga</button>
        </PageHeader>
        <div className="surface flex flex-wrap items-center gap-5 px-5 py-4 text-sm">
          <span className="font-semibold text-slate-700">{isLoading || error ? "—" : jobs.length} vagas publicadas</span>
          <span className="flex items-center gap-2 text-slate-500"><span className="h-2 w-2 rounded-full bg-red-500" />{isLoading || error ? "—" : expiredJobsCount} expiradas</span>
          <span className="flex items-center gap-2 text-slate-500"><span className="h-2 w-2 rounded-full bg-blue-500" />{isLoading || error ? "—" : openJobsCount} abertas</span>
          <span className="flex items-center gap-2 text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500" />{isLoading || error ? "—" : jobs.filter((job) => Number(job.flag_status) === 1).length} concluídas</span>
        </div>
        {isLoading ? <p role="status" className="surface p-6 text-sm text-slate-500">Carregando suas vagas...</p> : error ? <p role="alert" className="surface p-6 text-sm text-rose-600">
          {error}
        </p> : jobs.length === 0 ? <EmptyState icon={BriefcaseBusiness} title="Seu próximo projeto começa aqui" description="Publique sua primeira vaga e encontre profissionais para tirar sua ideia do papel.">
          <button type="button" className="btn-primary" onClick={() => navigate("/jobs/create")}><Plus size={17} />Criar minha primeira vaga</button>
        </EmptyState> : <div className="job-grid">
        {jobs.map((job) => (
          <JobCard
            key={job.id_vagas}
            job={job}
            onEdit={openEditModal}
            onDelete={openDeleteModal}
            onShowCandidates={openCandidatesModal}
            onComplete={
              job.usuario_selecionado && Number(job.flag_status) !== 1
                ? openCompleteJobModal
                : undefined
            }
          />
        ))}
        </div>}
      </div>

      <DeleteJobModal
        isOpen={showDeleteModal}
        job={selectedJob}
        onClose={closeDeleteModal}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
        title={"Tem certeza que deseja excluir a vaga"}
        btnName={{
          name1: "Excluindo...",
          name2: "Excluir"
        }}
      />

      <EditJobModal
        isOpen={showEditModal}
        job={selectedJob}
        onClose={closeEditModal}
        onSubmit={handleEdit}
        isSubmitting={isEditing}
      />

      <CandidatesModal
        isOpen={showCandidatesModal}
        job={selectedJob}
        candidates={candidates}
        isLoading={isLoadingCandidates}
        error={candidatesError}
        onClose={closeCandidatesModal}
        onRecuse={openRecuseCandidateModal}
        onAprove={openAproveCandidateModal}
        onChat={handleOpenCandidateChat}
      />

      <ConfirmActionModal
        isOpen={showRecuseCandidateModal}
        title="Recusar candidato"
        message="Tem certeza que deseja recusar o candidato"
        subject={selectedCandidate?.name}
        onClose={closeRecuseCandidateModal}
        onConfirm={handleRecuseCandidate}
        isLoading={isUpdatingCandidate}
        loadingText="Recusando..."
        confirmText="Recusar"
        confirmDisabled={!selectedCandidate}
        variant="danger"
      />

      <ConfirmActionModal
        isOpen={showAproveCandidateModal}
        title="Aprovar candidato"
        message="Tem certeza que deseja aprovar o candidato"
        subject={selectedCandidate?.name}
        onClose={closeAproveCandidateModal}
        onConfirm={handleAproveCandidate}
        isLoading={isUpdatingCandidate}
        loadingText="Aprovando..."
        confirmText="Aprovar"
        confirmDisabled={!selectedCandidate}
        variant="success"
      />

      <CompleteJobModal
        isOpen={showCompleteJobModal}
        job={selectedJob}
        onClose={closeCompleteJobModal}
        onConfirm={handleCompleteJob}
        isLoading={isCompletingJob}
      />
    </>
  );
}
