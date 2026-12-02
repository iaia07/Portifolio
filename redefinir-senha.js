// =========================================
// REDEFINIÇÃO DE SENHA (link enviado por e-mail)
// =========================================
const supabaseUrl = window.SUPABASE_URL;
const supabaseKey = window.SUPABASE_KEY;

let supabaseClient = null;

try {
    if (!supabaseUrl || !supabaseKey) {
        console.error("Configure SUPABASE_URL e SUPABASE_KEY em supabase-config.js.");
    } else if (typeof window.supabase !== "undefined") {
        supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
    }
} catch (erro) {
    console.error("Falha ao iniciar o Supabase:", erro.message);
}

const form = document.getElementById("redefinirForm");
const mensagem = document.getElementById("mensagem");

document.addEventListener("DOMContentLoaded", async () => {
    if (!supabaseClient) {
        mostrar("Supabase não carregado. Recarregue a página.", "red");
        form.querySelector("input[type=submit]").disabled = true;
        return;
    }

    // O Supabase coloca a sessão de recuperação na URL do link do e-mail.
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
        mostrar(
            "Link inválido ou expirado. Peça um novo link em \"Esqueceu sua senha?\".",
            "red"
        );
        form.querySelector("input[type=submit]").disabled = true;
        return;
    }

    mostrar("Digite a nova senha para concluir.", "#333");
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!supabaseClient) return;

    const novaSenha = document.getElementById("novaSenha").value;
    const confirmarSenha = document.getElementById("confirmarSenha").value;
    const botao = document.getElementById("novaSenhaBtn");

    if (novaSenha.length < 6) {
        mostrar("A senha precisa ter pelo menos 6 caracteres.", "red");
        return;
    }

    if (novaSenha !== confirmarSenha) {
        mostrar("As senhas não conferem.", "red");
        return;
    }

    botao.value = "Salvando...";
    botao.disabled = true;

    try {
        const { error } = await supabaseClient.auth.updateUser({
            password: novaSenha
        });

        if (error) {
            console.error("Erro ao redefinir senha:", error.message);
            mostrar(traduzirErro(error), "red");
            return;
        }

        mostrar("Senha alterada com sucesso! Redirecionando para o login...", "green");

        await supabaseClient.auth.signOut();

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);
    } catch (erro) {
        console.error("Erro na requisição:", erro.message);
        mostrar("Ocorreu um erro ao salvar a nova senha.", "red");
    } finally {
        botao.value = "Salvar nova senha";
        botao.disabled = false;
    }
});

function mostrar(texto, cor) {
    mensagem.style.color = cor;
    mensagem.textContent = texto;
}

function traduzirErro(error) {
    const texto = (error?.message || "").toLowerCase();

    if (texto.includes("same password")) {
        return "A nova senha deve ser diferente da anterior.";
    }

    if (texto.includes("weak") || texto.includes("password")) {
        return "Senha fraca. Use pelo menos 6 caracteres.";
    }

    if (texto.includes("expired") || texto.includes("invalid")) {
        return "Link inválido ou expirado. Peça um novo link.";
    }

    return "Não foi possível salvar a nova senha. Tente novamente.";
}
