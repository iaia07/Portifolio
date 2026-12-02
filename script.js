// =========================================
// CONFIGURAÇÃO DO SUPABASE
// Os valores ficam em supabase-config.js.
// A chave "publishable" pode ficar no front-end:
// quem protege os dados são as políticas (RLS) do Supabase.
// =========================================
const supabaseUrl = window.SUPABASE_URL;
const supabaseKey = window.SUPABASE_KEY;

let supabaseClient = null;
const formLogin = document.getElementById("loginForm");

// Só inicializa o Supabase na página de login (a home não carrega a biblioteca).
if (formLogin) {
    try {
        if (!supabaseUrl || !supabaseKey) {
            console.error("Configure SUPABASE_URL e SUPABASE_KEY em supabase-config.js.");
        } else if (typeof window.supabase === "undefined") {
            console.error("Biblioteca do Supabase não carregada nesta página.");
        } else {
            supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
        }
    } catch (erro) {
        console.error("Falha ao iniciar o Supabase:", erro.message);
    }
}

// =========================================
// LOGIN
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    if (!formLogin) return; // Esta página não é a de login.

    formLogin.addEventListener("submit", entrar);

    const botaoRecuperar = document.getElementById("recuperarSenha");

    if (botaoRecuperar) {
        botaoRecuperar.addEventListener("click", recuperarSenha);
    }

    verificarSessaoExistente();
});

// Se o usuário já estiver logado, não precisa ver a tela de login.
async function verificarSessaoExistente() {
    if (!supabaseClient) return;

    try {
        const { data } = await supabaseClient.auth.getSession();

        if (data.session) {
            window.location.replace("home.html");
        }
    } catch (erro) {
        console.error("Não foi possível verificar a sessão:", erro.message);
    }
}

async function entrar(event) {
    event.preventDefault();

    const email = document.getElementById("usuario").value.trim();
    const senha = document.getElementById("senha").value;
    const botao = document.getElementById("loginBtn");
    const mensagem = document.getElementById("mensagem");

    if (!supabaseClient) {
        mostrarMensagem(mensagem, "Supabase não carregado. Recarregue a página.", "red");
        return;
    }

    botao.value = "Entrando...";
    botao.disabled = true;
    mostrarMensagem(mensagem, "Verificando dados...", "#333");

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: senha
        });

        if (error) {
            console.error("Erro do Supabase:", error.message);
            mostrarMensagem(mensagem, traduzirErro(error), "red");
            return;
        }

        if (!data.session) {
            mostrarMensagem(
                mensagem,
                "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.",
                "red"
            );
            return;
        }

        mostrarMensagem(mensagem, "Login realizado com sucesso!", "green");

        setTimeout(() => {
            window.location.href = "home.html";
        }, 800);
    } catch (erro) {
        console.error("Erro na requisição:", erro.message);
        mostrarMensagem(mensagem, mensagemDeConexao(erro), "red");
    } finally {
        botao.value = "Login";
        botao.disabled = false;
    }
}

// =========================================
// RECUPERAÇÃO DE SENHA
// =========================================
async function recuperarSenha(event) {
    event.preventDefault();

    const email = document.getElementById("usuario").value.trim();
    const botao = document.getElementById("recuperarSenha");
    const mensagem = document.getElementById("mensagem");

    if (!supabaseClient) {
        mostrarMensagem(mensagem, "Supabase não carregado. Recarregue a página.", "red");
        return;
    }

    if (!email) {
        mostrarMensagem(mensagem, "Digite seu e-mail acima para receber o link de recuperação.", "red");
        document.getElementById("usuario").focus();
        return;
    }

    botao.disabled = true;
    mostrarMensagem(mensagem, "Enviando link de recuperação...", "#333");

    try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: new URL("redefinir-senha.html", window.location.href).href
        });

        if (error) {
            console.error("Erro ao enviar recuperação:", error.message);
            mostrarMensagem(mensagem, traduzirErro(error), "red");
            return;
        }

        // Mesma resposta exista ou não a conta, para não revelar e-mails cadastrados.
        mostrarMensagem(
            mensagem,
            "Se este e-mail estiver cadastrado, enviamos um link para redefinir a senha. Confira a caixa de entrada e o spam.",
            "green"
        );
    } catch (erro) {
        console.error("Erro na requisição:", erro.message);
        mostrarMensagem(mensagem, mensagemDeConexao(erro), "red");
    } finally {
        botao.disabled = false;
    }
}

// =========================================
// AUXILIARES
// =========================================
function mensagemDeConexao(erro) {
    const texto = (erro?.message || "").toLowerCase();

    if (
        texto.includes("failed to fetch") ||
        texto.includes("networkerror") ||
        texto.includes("load failed")
    ) {
        return "Não foi possível conectar ao Supabase. Confira a URL do projeto.";
    }

    return "Ocorreu um erro ao conectar com o servidor.";
}

function mostrarMensagem(elemento, texto, cor) {
    if (!elemento) return;

    elemento.style.color = cor;
    elemento.textContent = texto;
}

function traduzirErro(error) {
    const texto = (error?.message || "").toLowerCase();

    if (texto.includes("invalid login credentials")) {
        return "E-mail ou senha incorretos.";
    }

    if (texto.includes("email not confirmed")) {
        return "Confirme seu e-mail antes de entrar.";
    }

    if (texto.includes("too many requests") || texto.includes("rate limit")) {
        return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
    }

    if (texto.includes("invalid email") || texto.includes("unable to validate email")) {
        return "Digite um e-mail válido.";
    }

    if (texto.includes("redirect") && texto.includes("not allowed")) {
        return "A URL de redefinição não está autorizada no Supabase.";
    }

    return "Não foi possível concluir. Tente novamente.";
}
