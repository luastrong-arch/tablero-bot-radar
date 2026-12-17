export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Método no permitido" });
  }

  const token = (process.env.GITHUB_TOKEN || "").trim();
  const owner = (process.env.REPO_OWNER || "luastrong-arch").trim();
  const repo = (process.env.REPO_NAME || "bot-radar-quirurgico").trim();
  const workflow = (process.env.WORKFLOW_FILE || "bot_horario.yml").trim();
  const ref = (process.env.REPO_BRANCH || "main").trim();

  if (!token) {
    return res.status(500).json({ ok: false, error: "Falta GITHUB_TOKEN en Vercel" });
  }

  try {
    const ghRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflow}/dispatches`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        body: JSON.stringify({ ref }),
      }
    );

    if (!ghRes.ok) {
      const detalle = await ghRes.text();
      return res.status(ghRes.status).json({
        ok: false,
        error: `GitHub respondió ${ghRes.status}`,
        detalle,
      });
    }

    return res.status(200).json({
      ok: true,
      mensaje: `Workflow ${workflow} disparado en ${owner}/${repo} (${ref})`,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: "Error de red al contactar GitHub",
      detalle: String(err),
    });
  }
}
