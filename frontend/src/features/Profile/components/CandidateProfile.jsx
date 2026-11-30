import { useEffect, useState } from "react";
import { useParams, useOutletContext } from "react-router-dom";
import Profile from "../pages/Profile";
import api from "../../../services/api";

export default function CandidateProfile() {
  const { jobId, userId } = useParams();
  const { setProfileName } = useOutletContext();
  const requestKey = `${jobId}/${userId}`;
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    api.get(`/jobs/${jobId}/candidates`)
      .then(({ data }) => {
        if (!active) return;

        const candidate = data.find(
          (item) => Number(item.user_id) === Number(userId)
        );
        setResult({
          requestKey,
          profile: candidate || null,
          error: candidate ? "" : "Candidato não encontrado.",
        });
        setProfileName(candidate?.name || "");
      })
      .catch((err) => {
        if (!active) return;

        setResult({
          requestKey,
          profile: null,
          error: err.response?.data?.message || "Erro ao carregar perfil.",
        });
        setProfileName("");
      });

    return () => {
      active = false;
      setProfileName("");
    };
  }, [jobId, userId, requestKey, setProfileName]);

  if (result?.requestKey !== requestKey) {
    return <p role="status">Carregando perfil...</p>;
  }
  if (result.error) return <p role="alert">{result.error}</p>;
  if (!result.profile) return <p>Perfil não encontrado.</p>;

  return <Profile profile={result.profile} readOnly />;
}
