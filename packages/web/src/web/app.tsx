import { Route, Switch, Redirect } from "wouter";
import AdminDashboard from "./pages/admin/index";
import GrupoPublicPage from "./pages/public/grupo";
import ApoiadorPublicPage from "./pages/public/apoiador";

// Tags
import TagsPage from "./pages/admin/tags/index";
import TagFormPage from "./pages/admin/tags/form";
import TagExcluirPage from "./pages/admin/tags/excluir";

// Logradouros
import LogradourosPage from "./pages/admin/logradouros/index";
import LogradouroFormPage from "./pages/admin/logradouros/form";
import LogradouroExcluirPage from "./pages/admin/logradouros/excluir";

// Apoiadores
import ApoiadoresPage from "./pages/admin/apoiadores/index";
import ApoiadorFormPage from "./pages/admin/apoiadores/form";
import ApoiadorExcluirPage from "./pages/admin/apoiadores/excluir";

// Grupos
import GruposPage from "./pages/admin/grupos/index";
import GrupoFormPage from "./pages/admin/grupos/form";
import GrupoExcluirPage from "./pages/admin/grupos/excluir";

// Configurações
import ConfiguracoesPage from "./pages/admin/configuracoes/index";

// Logs
import LogsPage from "./pages/admin/logs/index";

// Candidato
import CandidatoPage from "./pages/admin/candidato/index";

// Inteligência Eleitoral
import RelatorioPage from "./pages/admin/inteligencia/relatorio";

export default function App() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/admin" />} />
      <Route path="/admin" component={AdminDashboard} />

      {/* Candidato */}
      <Route path="/admin/candidato" component={CandidatoPage} />

      {/* Inteligência Eleitoral */}
      <Route path="/admin/inteligencia/relatorio" component={RelatorioPage} />

      {/* Logs */}
      <Route path="/admin/logs" component={LogsPage} />

      {/* Configurações */}
      <Route path="/admin/configuracoes" component={ConfiguracoesPage} />

      {/* Tags */}
      <Route path="/admin/tags" component={TagsPage} />
      <Route path="/admin/tags/novo" component={TagFormPage} />
      <Route path="/admin/tags/:id/editar" component={TagFormPage} />
      <Route path="/admin/tags/:id/excluir" component={TagExcluirPage} />

      {/* Logradouros */}
      <Route path="/admin/logradouros" component={LogradourosPage} />
      <Route path="/admin/logradouros/novo" component={LogradouroFormPage} />
      <Route path="/admin/logradouros/:id/editar" component={LogradouroFormPage} />
      <Route path="/admin/logradouros/:id/excluir" component={LogradouroExcluirPage} />

      {/* Apoiadores */}
      <Route path="/admin/apoiadores" component={ApoiadoresPage} />
      <Route path="/admin/apoiadores/novo" component={ApoiadorFormPage} />
      <Route path="/admin/apoiadores/:id/editar" component={ApoiadorFormPage} />
      <Route path="/admin/apoiadores/:id/excluir" component={ApoiadorExcluirPage} />

      {/* Grupos */}
      <Route path="/admin/grupos" component={GruposPage} />
      <Route path="/admin/grupos/novo" component={GrupoFormPage} />
      <Route path="/admin/grupos/:id/editar" component={GrupoFormPage} />
      <Route path="/admin/grupos/:id/excluir" component={GrupoExcluirPage} />

      {/* Public */}
      <Route path="/g/:slug" component={GrupoPublicPage} />
      <Route path="/a/:slug" component={ApoiadorPublicPage} />

      <Route component={() => (
        <div className="min-h-screen flex items-center justify-center" style={{ background: "#F4F6F8" }}>
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2" style={{ color: "#111827" }}>404</h1>
            <p className="text-sm mb-4" style={{ color: "#6B7280" }}>Página não encontrada</p>
            <a href="/admin" className="text-sm font-medium" style={{ color: "#16A34A" }}>Ir para o painel</a>
          </div>
        </div>
      )} />
    </Switch>
  );
}
