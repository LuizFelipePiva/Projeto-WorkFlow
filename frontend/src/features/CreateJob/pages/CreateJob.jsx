import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

// import da api
import api from "../../../services/api";

// importacao de componentes
import JobForm from "../../../shared/components/JobForm";
import PageHeader from "../../../shared/components/PageHeader";

export default function CreateJob() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (formData) => {
        try {
            setIsSubmitting(true);
            await api.post("/jobs/createJob", { formData });
            navigate("/dashboard");
        } catch (error) {
            console.error("Erro ao criar vaga:", error);
            toast.error(error.response?.data?.message || "Não foi possível criar a vaga.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="page-stack mx-auto max-w-4xl">
            <PageHeader eyebrow="Conecte ideias a talentos" title="Publique uma oportunidade" description="Conte o que você precisa. Quanto mais clara a descrição, mais fácil encontrar o profissional certo." />
            <div className="surface p-5 sm:p-8">

                <JobForm
                    onSubmit={handleSubmit}
                    onCancel={() => navigate("/dashboard")}
                    submitLabel="Publicar vaga"
                    isSubmitting={isSubmitting}
                    useSkillsModal
                />
            </div>
        </div>
    );
}
