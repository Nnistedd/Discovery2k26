import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-0c4d9d15/health", (c) => {
  return c.json({ status: "ok" });
});

// ============================================================================
// PROJECTS ROUTES
// ============================================================================

// Get all projects
app.get("/make-server-0c4d9d15/projects", async (c) => {
  try {
    const projects = await kv.getByPrefix("project:");
    return c.json({ success: true, data: projects });
  } catch (error) {
    console.log("Error fetching projects:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Get single project
app.get("/make-server-0c4d9d15/projects/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const project = await kv.get(`project:${id}`);
    
    if (!project) {
      return c.json({ success: false, error: "Project not found" }, 404);
    }
    
    return c.json({ success: true, data: project });
  } catch (error) {
    console.log("Error fetching project:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Create project
app.post("/make-server-0c4d9d15/projects", async (c) => {
  try {
    const body = await c.req.json();
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const project = {
      id,
      name: body.name,
      description: body.description,
      startDate: body.startDate,
      endDate: body.endDate,
      admins: body.admins || [],
      client: body.client,
      status: body.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`project:${id}`, project);
    
    return c.json({ success: true, data: project });
  } catch (error) {
    console.log("Error creating project:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Update project
app.put("/make-server-0c4d9d15/projects/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existing = await kv.get(`project:${id}`);
    if (!existing) {
      return c.json({ success: false, error: "Project not found" }, 404);
    }
    
    const updated = {
      ...existing,
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`project:${id}`, updated);
    
    return c.json({ success: true, data: updated });
  } catch (error) {
    console.log("Error updating project:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Delete project
app.delete("/make-server-0c4d9d15/projects/:id", async (c) => {
  try {
    const id = c.req.param("id");
    
    // Delete project
    await kv.del(`project:${id}`);
    
    // Delete associated deliverables
    const deliverables = await kv.getByPrefix(`deliverable:${id}:`);
    for (const deliverable of deliverables) {
      await kv.del(`deliverable:${id}:${deliverable.id}`);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.log("Error deleting project:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// ============================================================================
// DELIVERABLES ROUTES
// ============================================================================

// Get deliverables for a project
app.get("/make-server-0c4d9d15/projects/:projectId/deliverables", async (c) => {
  try {
    const projectId = c.req.param("projectId");
    const deliverables = await kv.getByPrefix(`deliverable:${projectId}:`);
    return c.json({ success: true, data: deliverables });
  } catch (error) {
    console.log("Error fetching deliverables:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Create deliverable
app.post("/make-server-0c4d9d15/projects/:projectId/deliverables", async (c) => {
  try {
    const projectId = c.req.param("projectId");
    const body = await c.req.json();
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const deliverable = {
      id,
      projectId,
      name: body.name,
      description: body.description,
      format: body.format,
      deadline: body.deadline,
      admin: body.admin,
      status: body.status || 'pending',
      uploadDate: null,
      fileName: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`deliverable:${projectId}:${id}`, deliverable);
    
    // Send email notification (optional, can fail gracefully)
    try {
      await sendEmail({
        type: 'new-deliverable',
        to: body.clientEmail,
        data: {
          projectName: body.projectName,
          deliverableName: body.name,
          format: body.format,
          deadline: body.deadline,
        }
      });
    } catch (emailError) {
      console.log("Email sending failed (non-critical):", emailError);
    }
    
    return c.json({ success: true, data: deliverable });
  } catch (error) {
    console.log("Error creating deliverable:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Update deliverable
app.put("/make-server-0c4d9d15/deliverables/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    // Find deliverable
    const allDeliverables = await kv.getByPrefix("deliverable:");
    const existing = allDeliverables.find((d: any) => d.id === id);
    
    if (!existing) {
      return c.json({ success: false, error: "Deliverable not found" }, 404);
    }
    
    const updated = {
      ...existing,
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`deliverable:${existing.projectId}:${id}`, updated);
    
    return c.json({ success: true, data: updated });
  } catch (error) {
    console.log("Error updating deliverable:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Upload file for deliverable
app.post("/make-server-0c4d9d15/deliverables/:id/upload", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    // Find deliverable
    const allDeliverables = await kv.getByPrefix("deliverable:");
    const existing = allDeliverables.find((d: any) => d.id === id);
    
    if (!existing) {
      return c.json({ success: false, error: "Deliverable not found" }, 404);
    }
    
    const uploadDate = new Date();
    const deadline = new Date(existing.deadline);
    const status = uploadDate <= deadline ? 'on-time' : 'late';
    
    const updated = {
      ...existing,
      status,
      uploadDate: uploadDate.toISOString(),
      fileName: body.fileName,
      fileUrl: body.fileUrl,
      updatedAt: uploadDate.toISOString(),
    };
    
    await kv.set(`deliverable:${existing.projectId}:${id}`, updated);
    
    // Send confirmation email (optional, can fail gracefully)
    try {
      await sendEmail({
        type: status === 'late' ? 'late' : 'confirmation',
        to: body.userEmail,
        data: {
          projectName: body.projectName,
          deliverableName: existing.name,
          fileName: body.fileName,
          uploadDate: uploadDate.toISOString(),
          deadline: existing.deadline,
          status,
        }
      });
    } catch (emailError) {
      console.log("Email sending failed (non-critical):", emailError);
    }
    
    return c.json({ success: true, data: updated });
  } catch (error) {
    console.log("Error uploading file:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Delete deliverable
app.delete("/make-server-0c4d9d15/deliverables/:id", async (c) => {
  try {
    const id = c.req.param("id");
    
    // Find and delete deliverable
    const allDeliverables = await kv.getByPrefix("deliverable:");
    const existing = allDeliverables.find((d: any) => d.id === id);
    
    if (!existing) {
      return c.json({ success: false, error: "Deliverable not found" }, 404);
    }
    
    await kv.del(`deliverable:${existing.projectId}:${id}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log("Error deleting deliverable:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// ============================================================================
// USERS ROUTES
// ============================================================================

// Get all users
app.get("/make-server-0c4d9d15/users", async (c) => {
  try {
    const users = await kv.getByPrefix("user:");
    // Remove passwords from response
    const sanitized = users.map((u: any) => {
      const { password, ...rest } = u;
      return rest;
    });
    return c.json({ success: true, data: sanitized });
  } catch (error) {
    console.log("Error fetching users:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Create user
app.post("/make-server-0c4d9d15/users", async (c) => {
  try {
    const body = await c.req.json();
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const user = {
      id,
      name: body.name,
      email: body.email,
      role: body.role,
      password: body.password || 'password123', // In production, hash this!
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`user:${id}`, user);
    
    const { password, ...sanitized } = user;
    return c.json({ success: true, data: sanitized });
  } catch (error) {
    console.log("Error creating user:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Update user
app.put("/make-server-0c4d9d15/users/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    const existing = await kv.get(`user:${id}`);
    if (!existing) {
      return c.json({ success: false, error: "User not found" }, 404);
    }
    
    const updated = {
      ...existing,
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`user:${id}`, updated);
    
    const { password, ...sanitized } = updated;
    return c.json({ success: true, data: sanitized });
  } catch (error) {
    console.log("Error updating user:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Delete user
app.delete("/make-server-0c4d9d15/users/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`user:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.log("Error deleting user:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// Login
app.post("/make-server-0c4d9d15/auth/login", async (c) => {
  try {
    const body = await c.req.json();
    const users = await kv.getByPrefix("user:");
    
    const user = users.find((u: any) => u.email === body.email && u.password === body.password);
    
    if (!user) {
      return c.json({ success: false, error: "Invalid credentials" }, 401);
    }
    
    const { password, ...sanitized } = user;
    return c.json({ success: true, data: sanitized });
  } catch (error) {
    console.log("Error logging in:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

// ============================================================================
// AI ASSISTANT ROUTE
// ============================================================================

app.post("/make-server-0c4d9d15/ai/chat", async (c) => {
  try {
    const body = await c.req.json();
    const { message, conversationHistory } = body;
    
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    
    if (!apiKey) {
      // Fallback to rule-based responses
      return c.json({ 
        success: true, 
        data: { 
          response: getRuleBasedResponse(message),
          usingFallback: true 
        } 
      });
    }
    
    // Get context data for AI
    const projects = await kv.getByPrefix("project:");
    const deliverables = await kv.getByPrefix("deliverable:");
    
    const systemPrompt = `Tu es un assistant virtuel pour LuxDev, une plateforme de suivi de projets. Tu aides les utilisateurs avec leurs questions sur :
- Les projets en cours et leur statut
- Les livrables et leurs dates limites
- L'upload de fichiers
- Les statuts (en attente, reçu à temps, reçu en retard)
- Les notifications par email

Contexte actuel :
- ${projects.length} projets dans la base de données
- ${deliverables.length} livrables au total

Réponds de manière professionnelle, concise et en français. Si tu ne connais pas une information précise, propose à l'utilisateur de consulter la page appropriée de l'application.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...(conversationHistory || []),
      { role: "user", content: message }
    ];
    
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: messages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }
    
    const data = await response.json();
    const aiResponse = data.choices[0].message.content;
    
    return c.json({ 
      success: true, 
      data: { 
        response: aiResponse,
        usingFallback: false 
      } 
    });
    
  } catch (error) {
    console.log("Error in AI chat:", error);
    // Fallback to rule-based
    return c.json({ 
      success: true, 
      data: { 
        response: getRuleBasedResponse(body.message),
        usingFallback: true,
        error: (error as Error).message
      } 
    });
  }
});

// ============================================================================
// EMAIL SENDING FUNCTION
// ============================================================================

async function sendEmail(options: { type: string; to: string; data: any }) {
  try {
    const apiKey = Deno.env.get("RESEND_API_KEY");
    
    if (!apiKey) {
      console.log("⚠️ RESEND_API_KEY not configured - Email would be sent:", options);
      return;
    }
    
    const emailTemplates: Record<string, { subject: string; html: string }> = {
      'reminder': {
        subject: `Rappel : Date limite approche - ${options.data.deliverableName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h2>LuxDev - Rappel d'échéance</h2>
            </div>
            <div style="padding: 30px; border: 1px solid #e2e8f0;">
              <p>Bonjour,</p>
              <p>Nous vous rappelons qu'un livrable arrive bientôt à échéance pour le projet <strong>${options.data.projectName}</strong>.</p>
              <div style="background: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0;">${options.data.deliverableName}</h3>
                <p><strong>Format attendu :</strong> ${options.data.format}</p>
                <p><strong>Date limite :</strong> ${new Date(options.data.deadline).toLocaleDateString('fr-FR')}</p>
              </div>
              <p>Cordialement,<br/>L'équipe LuxDev</p>
            </div>
          </div>
        `
      },
      'confirmation': {
        subject: `✓ Fichier reçu avec succès - ${options.data.deliverableName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #10b981; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h2>✓ Fichier reçu avec succès</h2>
            </div>
            <div style="padding: 30px; border: 1px solid #e2e8f0;">
              <p>Bonjour,</p>
              <p>Nous confirmons la réception de votre fichier pour le projet <strong>${options.data.projectName}</strong>.</p>
              <div style="background: #d1fae5; border: 1px solid #10b981; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0;">${options.data.deliverableName}</h3>
                <p><strong>Fichier :</strong> ${options.data.fileName}</p>
                <p><strong>Reçu le :</strong> ${new Date(options.data.uploadDate).toLocaleString('fr-FR')}</p>
                <p style="color: #10b981;"><strong>Statut : Reçu à temps</strong></p>
              </div>
              <p>Merci pour votre collaboration,<br/>L'équipe LuxDev</p>
            </div>
          </div>
        `
      },
      'late': {
        subject: `⚠ Fichier reçu en retard - ${options.data.deliverableName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h2>⚠ Fichier reçu en retard</h2>
            </div>
            <div style="padding: 30px; border: 1px solid #e2e8f0;">
              <p>Bonjour,</p>
              <p>Un fichier a été reçu <strong>après la date limite</strong> pour le projet <strong>${options.data.projectName}</strong>.</p>
              <div style="background: #fee2e2; border: 1px solid #dc2626; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0;">${options.data.deliverableName}</h3>
                <p><strong>Fichier :</strong> ${options.data.fileName}</p>
                <p><strong>Date limite :</strong> ${new Date(options.data.deadline).toLocaleDateString('fr-FR')}</p>
                <p><strong>Date de réception :</strong> ${new Date(options.data.uploadDate).toLocaleString('fr-FR')}</p>
                <p style="color: #dc2626;"><strong>Statut : Reçu en retard</strong></p>
              </div>
              <p>Notification automatique,<br/>Système LuxDev</p>
            </div>
          </div>
        `
      },
      'new-deliverable': {
        subject: `Nouveau livrable à fournir - ${options.data.deliverableName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h2>Nouveau livrable à fournir</h2>
            </div>
            <div style="padding: 30px; border: 1px solid #e2e8f0;">
              <p>Bonjour,</p>
              <p>Un nouveau livrable a été ajouté à votre projet <strong>${options.data.projectName}</strong>.</p>
              <div style="background: #dbeafe; border: 1px solid #2563eb; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0;">${options.data.deliverableName}</h3>
                <p><strong>Format attendu :</strong> ${options.data.format}</p>
                <p><strong>Date limite :</strong> ${new Date(options.data.deadline).toLocaleDateString('fr-FR')}</p>
              </div>
              <p>Cordialement,<br/>L'équipe LuxDev</p>
            </div>
          </div>
        `
      }
    };
    
    const template = emailTemplates[options.type];
    
    if (!template) {
      console.log("Unknown email type:", options.type);
      return;
    }
    
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: "LuxDev <noreply@resend.dev>",
        to: options.to,
        subject: template.subject,
        html: template.html,
      }),
    });
    
    if (!response.ok) {
      const error = await response.text();
      console.log("Error sending email:", error);
    } else {
      console.log("✓ Email sent successfully to:", options.to);
    }
    
  } catch (error) {
    console.log("Error in sendEmail:", error);
  }
}

// Rule-based fallback responses
function getRuleBasedResponse(input: string): string {
  const lower = input.toLowerCase();
  
  if (lower.includes('projet') || lower.includes('projets')) {
    return "Pour consulter vos projets, rendez-vous dans la section 'Projets' du menu. Vous y trouverez tous les projets qui vous sont assignés avec leurs statuts et livrables. Vous pouvez également créer, modifier ou supprimer des projets si vous avez les permissions nécessaires.";
  }
  if (lower.includes('livrable') || lower.includes('livrables')) {
    return "Les livrables sont organisés par projet. Chaque livrable indique le format attendu, la date limite et le statut actuel (en attente, reçu à temps, ou reçu en retard). Vous pouvez ajouter, modifier ou supprimer des livrables depuis la page de détail du projet.";
  }
  if (lower.includes('date') || lower.includes('deadline') || lower.includes('délai') || lower.includes('échéance')) {
    return "Les dates limites sont affichées pour chaque livrable. Les livrables en retard sont signalés en rouge. Vous pouvez filtrer par statut pour voir rapidement les échéances urgentes. Des rappels par email sont envoyés automatiquement 3 jours avant chaque échéance.";
  }
  if (lower.includes('upload') || lower.includes('télécharger') || lower.includes('envoyer') || lower.includes('fichier')) {
    return "Pour uploader un fichier, accédez à la page du projet concerné, puis cliquez sur 'Upload' pour le livrable correspondant. Assurez-vous que le format du fichier correspond aux exigences. Vous recevrez un email de confirmation une fois le fichier uploadé.";
  }
  if (lower.includes('statut') || lower.includes('status')) {
    return "Il existe 3 statuts principaux : 'En attente' (pas encore reçu), 'Reçu à temps' (reçu avant la deadline), et 'Reçu en retard' (reçu après la deadline). Les couleurs vous aident : orange = en attente, vert = à temps, rouge = retard.";
  }
  if (lower.includes('retard')) {
    return "Les fichiers en retard sont marqués en rouge et un email d'alerte est envoyé automatiquement. Vous recevrez des notifications par email avant les dates limites pour éviter les retards.";
  }
  if (lower.includes('notification') || lower.includes('email') || lower.includes('mail')) {
    return "Les notifications par email sont envoyées automatiquement : rappels 3 jours avant échéance, confirmation de réception immédiate après upload, et alertes de retard si un fichier est reçu après la date limite.";
  }
  if (lower.includes('utilisateur') || lower.includes('user') || lower.includes('admin')) {
    return "Il existe 3 types d'utilisateurs : Super Admin (gère tout), Admin (gère les projets assignés), et Client (upload les fichiers). Les Super Admins peuvent créer, modifier et supprimer des utilisateurs depuis la section Utilisateurs.";
  }
  if (lower.includes('créer') || lower.includes('ajouter') || lower.includes('nouveau')) {
    return "Pour créer un nouvel élément (projet, livrable ou utilisateur), accédez à la section correspondante et cliquez sur le bouton 'Nouveau' ou 'Ajouter'. Remplissez le formulaire et validez. Un email de notification sera envoyé aux personnes concernées.";
  }
  if (lower.includes('modifier') || lower.includes('éditer') || lower.includes('changer')) {
    return "Pour modifier un élément, cliquez sur l'icône d'édition (crayon) ou sur l'élément lui-même pour accéder à ses détails. Modifiez les informations souhaitées et enregistrez les changements.";
  }
  if (lower.includes('supprimer') || lower.includes('effacer') || lower.includes('delete')) {
    return "Pour supprimer un élément, cliquez sur l'icône de suppression (corbeille). Une confirmation vous sera demandée. Attention : la suppression d'un projet supprime également tous ses livrables associés.";
  }
  
  return "Je peux vous aider avec les questions sur les projets, les livrables, les dates limites, les uploads, les statuts, les utilisateurs et les notifications par email. N'hésitez pas à me poser une question plus spécifique !";
}

Deno.serve(app.fetch);