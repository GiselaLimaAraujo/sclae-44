import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  updateDoc,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";

import { auth, db } from "./firebase/config";


import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
  SafeAreaView,
} from "react-native-safe-area-context";


const Stack = createNativeStackNavigator();


// =====================================================
// TELA DE LOGIN
// =====================================================


function TelaLogin({ navigation }) {
  const [email, setEmail] = React.useState("");
  const [senha, setSenha] = React.useState("");


  async function realizarLogin() {
    if (!email.trim() || !senha) {
      Alert.alert("Atenção", "Informe seu e-mail e sua senha.");
      return;
    }

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        senha
      );

      navigation.replace("Inicio");
    } catch (erro) {
      console.log("Erro no login:", erro.code, erro.message);

      Alert.alert(
        "Falha no login",
        "Não foi possível entrar. Confira seu e-mail e senha."
      );
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>SCLAE</Text>


      <Text style={styles.subtitulo}>
        Sistema de Controle de Laboratórios e Equipamentos
      </Text>


      <View style={styles.formulario}>
        <Text style={styles.label}>E-mail</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite seu e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />


        <Text style={styles.label}>Senha</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite sua senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />


        <TouchableOpacity
          style={styles.botao}
          onPress={realizarLogin}
        >
          <Text style={styles.textoBotao}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoPrincipal}
          onPress={() => navigation.navigate("LoginAdmin")}
        >
          <Text style={styles.textoBotaoPrincipal}>
            Sou administrador
          </Text>
        </TouchableOpacity>


        <TouchableOpacity onPress={() => navigation.navigate("Cadastro")}>
          <Text style={styles.link}>
            Ainda não possui uma conta? Cadastre-se
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}


// =====================================================
// TELA DE LOGIN ADMIN
// =====================================================

function TelaLoginAdmin({ navigation }) {
  const [email, setEmail] = React.useState("");
  const [senha, setSenha] = React.useState("");



  async function realizarLogin() {
    if (!email.trim() || !senha) {
      Alert.alert("Atenção", "Informe seu e-mail e sua senha.");
      return;
    }

    try {
      const credencial = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        senha
      );

      const usuarioRef = doc(
        db,
        "usuarios",
        credencial.user.uid
      );

      const usuarioDoc = await getDoc(usuarioRef);

      if (
        !usuarioDoc.exists() ||
        usuarioDoc.data().tipoUsuario !== "admin"
      ) {
        await signOut(auth);

        Alert.alert(
          "Acesso negado",
          "Esta conta não possui permissão de administrador."
        );

        return;
      }

      navigation.replace("Admin");

    } catch (erro) {
      console.log("Erro no login admin:", erro);

      Alert.alert(
        "Falha no login",
        "Confira seu e-mail e sua senha."
      );
    }
  }


  return (
    <View style={styles.container}>
      <Text style={styles.logo}>SCLAE</Text>


      <Text style={styles.subtitulo}>
        Login administrador do Sistema de Controle de Laboratórios e Equipamentos
      </Text>


      <View style={styles.formulario}>
        <Text style={styles.label}>E-mail</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite seu e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />


        <Text style={styles.label}>Senha</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite sua senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />


        <TouchableOpacity
          style={styles.botao}
          onPress={realizarLogin}
        >
          <Text style={styles.textoBotao}>Entrar</Text>
        </TouchableOpacity>


      </View>
    </View>
  );
}


// =====================================================
// TELA DE CADASTRO
// =====================================================


function TelaCadastro({ navigation }) {
  const [nome, setNome] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [siape, setSiape] = React.useState("");
  const [senha, setSenha] = React.useState("");
  const [confirmarSenha, setConfirmarSenha] = React.useState("");
  const [tipoUsuario, setTipoUsuario] = React.useState("");


  async function cadastrarUsuario() {
    if (
      !nome.trim() ||
      !email.trim() ||
      !siape.trim() ||
      !senha ||
      !confirmarSenha ||
      !tipoUsuario
    ) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert("Atenção", "As senhas não coincidem.");
      return;
    }

    if (senha.length < 6) {
      Alert.alert(
        "Atenção",
        "A senha precisa ter pelo menos 6 caracteres."
      );
      return;
    }

    try {
      const credencial = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        senha
      );

      await setDoc(doc(db, "usuarios", credencial.user.uid), {
        nome: nome.trim(),
        email: email.trim(),
        siape: siape.trim(),
        tipoUsuario: tipoUsuario,
        criadoEm: serverTimestamp(),
      });

      await signOut(auth);

      Alert.alert(
        "Cadastro realizado!",
        "Sua conta foi criada com sucesso."
      );

      navigation.navigate("Login");
    } catch (erro) {
      console.log("Erro no cadastro:", erro.code, erro.message);

      let mensagem = "Não foi possível concluir o cadastro.";

      if (erro.code === "auth/email-already-in-use") {
        mensagem = "Este e-mail já possui uma conta cadastrada.";
      } else if (erro.code === "auth/invalid-email") {
        mensagem = "O e-mail informado é inválido.";
      } else if (erro.code === "auth/weak-password") {
        mensagem = "A senha é muito fraca.";
      } else if (erro.code === "permission-denied") {
        mensagem =
          "A conta pode ter sido criada, mas o banco recusou o salvamento dos dados. Verifique as regras do Firestore.";
      }

      Alert.alert("Erro no cadastro", mensagem);
    }
  }


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Criar conta</Text>


      <Text>Preencha os dados para criar seu acesso</Text>


      <View style={styles.formulario}>
        <Text style={styles.label}>Nome</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite seu nome"
          value={nome}
          onChangeText={setNome}
        />


        <Text style={styles.label}>E-mail</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite seu e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />


        <Text style={styles.label}>SIAPE</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite seu SIAPE"
          value={siape}
          onChangeText={setSiape}
        />


        <Text style={styles.label}>Senha</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite sua senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />


        <Text style={styles.label}>Confirmar Senha</Text>


        <TextInput
          style={styles.input}
          placeholder="Digite sua senha novamente"
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          secureTextEntry
        />


        <Text style={styles.label}>Tipo de usuário</Text>


        <View style={styles.input}>
          <Picker
            selectedValue={tipoUsuario}
            onValueChange={(itemValue) => setTipoUsuario(itemValue)}
          >
            <Picker.Item label="Selecione o tipo de usuário" value="" />
            <Picker.Item label="Docente" value="docente" />
            <Picker.Item label="Servidor" value="servidor" />
          </Picker>
        </View>


        <TouchableOpacity
          style={styles.botao}
          onPress={cadastrarUsuario}
        >
          <Text style={styles.textoBotao}>Cadastrar</Text>
        </TouchableOpacity>


        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.link}>Voltar para o login</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}


// =====================================================
// MENU INFERIOR
// =====================================================


function MenuInferior({ navigation, telaAtual }) {
  return (
    <View style={styles.menuInferior}>
      <TouchableOpacity
        style={styles.itemMenu}
        onPress={() => navigation.navigate("Inicio")}
      >
        <Text style={styles.iconeMenu}>⌂</Text>
        <Text
          style={[styles.textoMenu, telaAtual === "Inicio" && styles.menuAtivo]}
        >
          Início
        </Text>
      </TouchableOpacity>


      <TouchableOpacity
        style={styles.itemMenu}
        onPress={() => navigation.navigate("Ambientes")}
      >
        <Text style={styles.iconeMenu}>▥</Text>
        <Text
          style={[
            styles.textoMenu,
            telaAtual === "Ambientes" && styles.menuAtivo,
          ]}
        >
          Ambientes
        </Text>
      </TouchableOpacity>


      <TouchableOpacity
        style={styles.itemMenu}
        onPress={() => navigation.navigate("Reservas")}
      >
        <Text style={styles.iconeMenu}>▦</Text>
        <Text
          style={[
            styles.textoMenu,
            telaAtual === "Reservas" && styles.menuAtivo,
          ]}
        >
          Reservas
        </Text>
      </TouchableOpacity>


      <TouchableOpacity
        style={styles.itemMenu}
        onPress={() => navigation.navigate("Perfil")}
      >
        <Text style={styles.iconeMenu}>♙</Text>


        <Text
          style={[styles.textoMenu, telaAtual === "Perfil" && styles.menuAtivo]}
        >
          Perfil
        </Text>
      </TouchableOpacity>
    </View>
  );
}


// =====================================================
// CABEÇALHO
// =====================================================


function Cabecalho({ navigation, titulo, voltar = false }) {
  return (
    <View style={styles.cabecalho}>
      {voltar ? (
        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.setaVoltar}>‹</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.logoArea}>
          <View style={styles.logoIcone}>
            <Text style={styles.logoSimbolo}>▰</Text>
          </View>


          <Text style={styles.logoPequeno}>SCLAE</Text>
        </View>
      )}


      {voltar && <Text style={styles.tituloCabecalho}>{titulo}</Text>}


      {!voltar && (
        <View style={styles.perfilIcone}>
          <Text style={styles.perfilTexto}>♙</Text>
        </View>
      )}
    </View>
  );
}


// =====================================================
// TELA INICIAL
// =====================================================


function TelaInicio({ navigation }) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView
          contentContainerStyle={styles.conteudoInicio}
          showsVerticalScrollIndicator={false}
        >
          <Cabecalho navigation={navigation} />


          <Text style={styles.tituloSaudacao}>Olá, Ana Paula!</Text>


          <Text style={styles.subtituloSaudacao}>
            O que você deseja fazer hoje?
          </Text>


          {/* AÇÕES */}


          <View style={styles.acoes}>
            <TouchableOpacity
              style={styles.cardAcao}
              onPress={() => navigation.navigate("Ambientes")}
            >
              <View style={styles.iconeAcao}>
                <Text style={styles.iconeAcaoTexto}>▣</Text>
              </View>


              <Text style={styles.textoAcao}>RESERVAR</Text>
              <Text style={styles.textoAcao}>SALA/LAB</Text>
            </TouchableOpacity>


            <TouchableOpacity
              style={styles.cardAcao}
              onPress={() =>

                navigation.navigate("Ocorrencia")

              }
            >
              <View style={styles.iconeAcao}>
                <Text style={styles.iconeAcaoTexto}>△</Text>
              </View>


              <Text style={styles.textoAcao}>Registrar</Text>
              <Text style={styles.textoAcao}>ocorrência</Text>
            </TouchableOpacity>

          </View>


          {/* MINHAS RESERVAS */}


          <Text style={styles.tituloSecao}>Minhas reservas</Text>


          <View style={styles.cardReserva}>
            <View>
              <Text style={styles.reservaTitulo}>
                Laboratório de{"\n"}Informática 01
              </Text>


              <Text style={styles.reservaData}>24/09/2026 • 08:00 - 10:00</Text>


              <Text style={styles.reservaDescricao}>Aula de Informática</Text>
            </View>


            <View style={styles.statusConfirmada}>
              <Text style={styles.statusTexto}>• Confirmada</Text>
            </View>
          </View>

        </ScrollView>



        <MenuInferior navigation={navigation} telaAtual="Inicio" />
      </View>
    </SafeAreaView>
  );
}


// =====================================================
// TELA AMBIENTES (RESERVAR SALA/LAB)
// =====================================================


function TelaAmbientes({ navigation }) {
  const ambientes = [
    {
      nome: "Sala 01",
      capacidade: "40 pessoas",
      local: "Bloco A • 1º andar",
      equipamentos: "Projetor, 40 carteiras, ar-condicionado",
    },
    {
      nome: "Sala 03",
      capacidade: "35 pessoas",
      local: "Bloco A • 1º andar",
      equipamentos: "Projetor, 35 carteiras, ar-condicionado",
    },
    {
      nome: "Laboratório de Informática 01",
      capacidade: "30 pessoas",
      local: "Bloco B • Térreo",
      equipamentos: "30 computadores, projetor, ar-condicionado",
    },
    {
      nome: "Laboratório de Informática 02",
      capacidade: "25 pessoas",
      local: "Bloco B • Térreo",
      equipamentos: "25 computadores, projetor",
    },
  ];

  const [dataBusca, setDataBusca] = React.useState(new Date());
  const [horaBusca, setHoraBusca] = React.useState(new Date());

  const [mostrarData, setMostrarData] = React.useState(false);
  const [mostrarHora, setMostrarHora] = React.useState(false);

  const [resultados, setResultados] = React.useState([]);
  const [pesquisou, setPesquisou] = React.useState(false);
  const [carregando, setCarregando] = React.useState(false);

  function formatarDataISO(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `ano-{mes}-${dia}`;
  }

  function formatarData(data) {
    return data.toLocaleDateString("pt-BR");
  }

  function formatarHora(data) {
    return data.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }

  async function pesquisarDisponibilidade() {
    setCarregando(true);
    setPesquisou(false);

    try {
      const dataSelecionada = formatarDataISO(dataBusca);
      const horarioSelecionado = formatarHora(horaBusca);

      const consulta = query(
        collection(db, "reservas"),
        where("data", "==", dataSelecionada)
      );

      const snapshot = await getDocs(consulta);

      const reservasDoDia = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      }));

      const listaAtualizada = ambientes.map((ambiente) => {

        const reservaEncontrada = reservasDoDia.find((reserva) => {

          if (
            reserva.ambienteNome !== ambiente.nome ||
            reserva.status === "cancelada"
          ) {
            return false;
          }

          const inicio = reserva.horaInicial;
          const fim = reserva.horaFinal;

          return (
            horarioSelecionado >= inicio &&
            horarioSelecionado < fim
          );
        });

        return {
          ...ambiente,
          disponivel: !reservaEncontrada,
          reserva: reservaEncontrada,
        };
      });

      setResultados(listaAtualizada);
      setPesquisou(true);

    } catch (erro) {
      console.log("Erro ao pesquisar ambientes:", erro);

      Alert.alert(
        "Erro na pesquisa",
        "Não foi possível consultar a disponibilidade. Verifique sua conexão."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>

        <View style={styles.conteudoAmbientes}>

          <Cabecalho
            navigation={navigation}
            titulo="Reservar Sala/Lab"
            voltar={true}
          />

          <Text style={styles.instrucao}>
            Consulte salas e laboratórios disponíveis para a data
            e o horário desejados.
          </Text>

          {/* DATA */}

          <Text style={styles.label}>
            Data desejada
          </Text>

          <TouchableOpacity
            style={styles.inputReserva}
            onPress={() => setMostrarData(true)}
          >
            <Text style={styles.textoSeletor}>
              📅 {formatarData(dataBusca)}
            </Text>
          </TouchableOpacity>

          {mostrarData && (
            <DateTimePicker
              value={dataBusca}
              mode="date"
              display="calendar"
              minimumDate={new Date()}
              onChange={(event, dataSelecionada) => {
                setMostrarData(false);

                if (dataSelecionada) {
                  setDataBusca(dataSelecionada);
                }
              }}
            />
          )}

          {/* HORÁRIO */}

          <Text style={styles.label}>
            Horário desejado
          </Text>

          <TouchableOpacity
            style={styles.inputReserva}
            onPress={() => setMostrarHora(true)}
          >
            <Text style={styles.textoSeletor}>
              🕒 {formatarHora(horaBusca)}
            </Text>
          </TouchableOpacity>

          {mostrarHora && (
            <DateTimePicker
              value={horaBusca}
              mode="time"
              display="clock"
              is24Hour={true}
              onChange={(event, horarioSelecionado) => {
                setMostrarHora(false);

                if (horarioSelecionado) {
                  setHoraBusca(horarioSelecionado);
                }
              }}
            />
          )}

          {/* PESQUISAR */}

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={pesquisarDisponibilidade}
            disabled={carregando}
          >
            <Text style={styles.textoBotaoPrincipal}>
              {carregando ? "Pesquisando..." : "Pesquisar disponibilidade"}
            </Text>
          </TouchableOpacity>

          {/* RESULTADOS */}

          {pesquisou && (
            <>
              <Text style={styles.tituloPagina}>
                Resultados da pesquisa
              </Text>

              <Text style={styles.instrucao}>
                {formatarData(dataBusca)} às {formatarHora(horaBusca)}
              </Text>

              {resultados.map((ambiente, index) => (

                <View
                  style={styles.cardAmbiente}
                  key={index}
                >

                  <Text style={styles.nomeAmbiente}>
                    {ambiente.nome}
                  </Text>

                  <Text style={styles.detalheAmbiente}>
                    {ambiente.capacidade} • {ambiente.local}
                  </Text>

                  <Text style={styles.equipamentos}>
                    {ambiente.equipamentos}
                  </Text>

                  <View
                    style={[
                      styles.statusAmbiente,
                      !ambiente.disponivel && styles.statusOcupado,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusAmbienteTexto,
                        !ambiente.disponivel &&
                        styles.statusOcupadoTexto,
                      ]}
                    >
                      {ambiente.disponivel
                        ? "• Disponível"
                        : "• Ocupado neste horário"}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.botaoReservar}
                    disabled={!ambiente.disponivel}
                    onPress={() => {
                      navigation.navigate("DetalhesAmbiente", {
                        ambiente: ambiente,
                        dataBusca: formatarDataISO(dataBusca),
                        horaBusca: formatarHora(horaBusca),
                      });
                    }}
                  >
                    <Text
                      style={[
                        styles.textoReservar,
                        !ambiente.disponivel && {
                          color: "#999",
                        },
                      ]}
                    >
                      {ambiente.disponivel
                        ? "Reservar"
                        : "Indisponível"}
                    </Text>
                  </TouchableOpacity>

                </View>

              ))}

              {resultados.length > 0 &&
                resultados.every((item) => !item.disponivel) && (
                  <Text style={styles.subtituloOcorrencia}>
                    Nenhum ambiente disponível neste horário.
                  </Text>
                )}
            </>
          )}

        </View>

        <MenuInferior
          navigation={navigation}
          telaAtual="Ambientes"
        />

      </View>
    </SafeAreaView>
  );
}

// =====================================================
// TELA DE DETALHES E SOLICITAÇÃO DE RESERVA
// =====================================================


function TelaDetalhesAmbiente({ navigation, route }) {
  const ambiente = route.params.ambiente;


  const anoAtual = new Date().getFullYear();

  const [data, setData] = React.useState(
    route.params.dataBusca
      ? new Date(route.params.dataBusca + "T12:00:00")
      : new Date()
  );

  const [horaInicial, setHoraInicial] = React.useState(() => {
    const horario = new Date();

    if (route.params.horaBusca) {
      const [hora, minuto] = route.params.horaBusca.split(":");
      horario.setHours(Number(hora), Number(minuto), 0, 0);
    }

    return horario;
  });

  const [horaFinal, setHoraFinal] = React.useState(() => {
    const horario = new Date();

    if (route.params.horaBusca) {
      const [hora, minuto] = route.params.horaBusca.split(":");

      horario.setHours(Number(hora) + 1, Number(minuto), 0, 0);
    } else {
      horario.setHours(horario.getHours() + 1);
    }

    return horario;
  });


  const [mostrarCalendario, setMostrarCalendario] = React.useState(false);
  const [mostrarHoraInicial, setMostrarHoraInicial] = React.useState(false);
  const [mostrarHoraFinal, setMostrarHoraFinal] = React.useState(false);

  function formatarData(valor) {
    return valor.toLocaleDateString("pt-BR");
  }

  function formatarHora(valor) {
    return valor.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }


  async function realizarReserva() {
    if (data.getFullYear() !== anoAtual) {
      Alert.alert("Data inválida", "Selecione uma data válida.");
      return;
    }

    const inicio =
      horaInicial.getHours() * 60 + horaInicial.getMinutes();

    const fim =
      horaFinal.getHours() * 60 + horaFinal.getMinutes();

    if (fim <= inicio) {
      Alert.alert(
        "Horário inválido",
        "O horário final deve ser posterior ao inicial."
      );
      return;
    }

    try {
      const usuario = auth.currentUser;

      if (!usuario) {
        Alert.alert("Erro", "Faça login novamente.");
        return;
      }

      const dataReserva = data.toISOString().split("T")[0];

      const consulta = query(
        collection(db, "reservas"),
        where("ambienteId", "==", ambiente.id),
        where("data", "==", dataReserva)
      );

      const resultado = await getDocs(consulta);

      const conflito = resultado.docs.some((documento) => {
        const reserva = documento.data();

        const inicioExistente = reserva.inicio;
        const fimExistente = reserva.fim;

        return (
          inicio < fimExistente &&
          fim > inicioExistente
        );
      });

      if (conflito) {
        Alert.alert(
          "Horário indisponível",
          "Este ambiente já possui uma reserva nesse período."
        );
        return;
      }

      // Buscar os dados do docente
      const usuarioDoc = await getDoc(
        doc(db, "usuarios", usuario.uid)
      );

      if (!usuarioDoc.exists()) {
        Alert.alert("Erro", "Dados do usuário não encontrados.");
        return;
      }

      const dadosUsuario = usuarioDoc.data();

      // Salvar reserva no Firebase
      await setDoc(doc(collection(db, "reservas")), {
        usuarioId: usuario.uid,

        nomeDocente: dadosUsuario.nome,

        ambienteId: ambiente.id,
        ambienteNome: ambiente.nome,

        data: dataReserva,

        inicio,
        fim,

        horaInicial: formatarHora(horaInicial),
        horaFinal: formatarHora(horaFinal),

        status: "Confirmada",

        criadoEm: serverTimestamp(),
      });

      Alert.alert(
        "Reserva realizada!",
        "Sua reserva foi salva com sucesso.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Reservas"),
          },
        ]
      );
    } catch (erro) {
      console.log("Erro ao reservar:", erro);

      Alert.alert("Erro", "Não foi possível realizar a reserva.");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView
          contentContainerStyle={styles.detalhesContainer}
          showsVerticalScrollIndicator={false}
        >

          {/* CABEÇALHO */}

          <View style={styles.cabecalhoDetalhes}>
            <TouchableOpacity
              style={styles.botaoVoltarDetalhes}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.setaVoltar}>‹</Text>
            </TouchableOpacity>

            <Text style={styles.nomeDetalhes}>
              {ambiente.nome}
            </Text>

            <View style={styles.espacoCabecalho} />
          </View>

          {/* STATUS */}

          <View style={styles.statusDisponivel}>
            <Text style={styles.statusDisponivelTexto}>
              • Disponível
            </Text>
          </View>

          {/* SOLICITAR RESERVA */}

          <Text style={styles.tituloSolicitar}>
            Solicitar reserva
          </Text>

          {/* DATA */}

          <Text style={styles.labelReserva}>
            Data da reserva
          </Text>

          <TouchableOpacity
            style={styles.inputReserva}
            onPress={() => setMostrarCalendario(true)}
          >
            <Text style={styles.textoSeletor}>
              📅  {formatarData(data)}
            </Text>
          </TouchableOpacity>

          {mostrarCalendario && (
            <DateTimePicker
              value={data}
              mode="date"
              display="calendar"
              minimumDate={new Date(anoAtual, 0, 1)}
              maximumDate={new Date(anoAtual, 11, 31)}
              onChange={(event, selectedDate) => {
                setMostrarCalendario(false);

                if (selectedDate) {
                  setData(selectedDate);
                }
              }}
            />
          )}

          {/* HORÁRIOS */}

          <View style={styles.linhaHorario}>

            {/* HORÁRIO INICIAL */}

            <View style={styles.campoHorario}>
              <Text style={styles.labelReserva}>
                Horário inicial
              </Text>

              <TouchableOpacity
                style={styles.inputHorario}
                onPress={() => setMostrarHoraInicial(true)}
              >
                <Text style={styles.textoSeletor}>
                  🕒 {formatarHora(horaInicial)}
                </Text>
              </TouchableOpacity>

              {mostrarHoraInicial && (
                <DateTimePicker
                  value={horaInicial}
                  mode="time"
                  display="clock"
                  is24Hour={true}
                  onChange={(event, selectedTime) => {
                    setMostrarHoraInicial(false);

                    if (selectedTime) {
                      setHoraInicial(selectedTime);
                    }
                  }}
                />
              )}
            </View>

            {/* HORÁRIO FINAL */}

            <View style={styles.campoHorario}>
              <Text style={styles.labelReserva}>
                Horário final
              </Text>

              <TouchableOpacity
                style={styles.inputHorario}
                onPress={() => setMostrarHoraFinal(true)}
              >
                <Text style={styles.textoSeletor}>
                  🕒 {formatarHora(horaFinal)}
                </Text>
              </TouchableOpacity>

              {mostrarHoraFinal && (
                <DateTimePicker
                  value={horaFinal}
                  mode="time"
                  display="clock"
                  is24Hour={true}
                  onChange={(event, selectedTime) => {
                    setMostrarHoraFinal(false);

                    if (selectedTime) {
                      setHoraFinal(selectedTime);
                    }
                  }}
                />
              )}
            </View>

          </View>

          {/* BOTÃO RESERVAR */}

          <TouchableOpacity
            style={styles.botaoReservarAgora}
            onPress={realizarReserva}
          >
            <Text style={styles.textoReservarAgora}>
              Reservar agora
            </Text>
          </TouchableOpacity>

          {/* ESCOLHER OUTRO AMBIENTE */}

          <TouchableOpacity
            style={styles.outroAmbiente}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.textoOutroAmbiente}>
              Escolher outro ambiente
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// =====================================================
// TELA MINHAS RESERVAS
// =====================================================



function TelaReservas({ navigation }) {
  const [reservas, setReservas] = React.useState([]);
  const [carregando, setCarregando] = React.useState(true);

  async function carregarReservas() {
    try {
      const usuario = auth.currentUser;

      if (!usuario) return;

      const consulta = query(
        collection(db, "reservas"),
        where("usuarioId", "==", usuario.uid)
      );

      const resultado = await getDocs(consulta);

      const lista = resultado.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      lista.sort((a, b) =>
        a.data.localeCompare(b.data) || a.inicio - b.inicio
      );

      setReservas(lista);
    } catch (erro) {
      console.log("Erro ao carregar reservas:", erro);
      Alert.alert("Erro", "Não foi possível carregar as reservas.");
    } finally {
      setCarregando(false);
    }
  }

  React.useEffect(() => {
    const unsubscribe = navigation.addListener(
      "focus",
      carregarReservas
    );

    carregarReservas();

    return unsubscribe;
  }, [navigation]);

  function abrirReserva(reserva) {
    navigation.navigate("EditarReserva", {
      reserva,
    });
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView
          contentContainerStyle={styles.conteudoInicio}
        >
          <Cabecalho navigation={navigation} />

          <Text style={styles.tituloPagina}>
            Minhas reservas
          </Text>

          {carregando ? (
            <Text>Carregando reservas...</Text>
          ) : reservas.length === 0 ? (
            <Text style={styles.subtituloOcorrencia}>
              Você ainda não possui reservas.
            </Text>
          ) : (
            reservas.map((reserva) => (
              <View
                key={reserva.id}
                style={[
                  styles.cardReservaGrande,
                  { marginBottom: 12 }
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.reservaTitulo}>
                    {reserva.ambienteNome}
                  </Text>

                  <Text style={styles.reservaData}>
                    {reserva.data}
                  </Text>

                  <Text style={styles.reservaDescricao}>
                    {reserva.horaInicial} às {reserva.horaFinal}
                  </Text>

                  <Text style={styles.reservaDescricao}>
                    Status: {reserva.status}
                  </Text>

                  <TouchableOpacity
                    style={styles.botaoPrincipal}
                    onPress={() => abrirReserva(reserva)}
                  >
                    <Text style={styles.textoBotaoPrincipal}>
                      Ver detalhes e editar
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={() => navigation.navigate("Ambientes")}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Fazer nova reserva
            </Text>
          </TouchableOpacity>
        </ScrollView>

        <MenuInferior
          navigation={navigation}
          telaAtual="Reservas"
        />
      </View>
    </SafeAreaView>
  );
}

// =====================================================
// TELA DE PERFIL
// =====================================================

function TelaPerfil({ navigation }) {

  async function realizarLogout() {
    Alert.alert(
      "Sair da conta",
      "Deseja realmente sair do sistema?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);

              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });

            } catch (erro) {
              console.log("Erro ao sair:", erro);

              Alert.alert(
                "Erro",
                "Não foi possível sair da conta."
              );
            }
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>

        <ScrollView contentContainerStyle={styles.conteudoInicio}>

          <Cabecalho navigation={navigation} />

          <Text style={styles.tituloPagina}>Perfil</Text>

          <View style={styles.cardPerfil}>

            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>AP</Text>
            </View>

            <Text style={styles.nomePerfil}>Ana Paula</Text>

            <Text style={styles.emailPerfil}>
              Usuário do SCLAE
            </Text>

          </View>

          {/* BOTÃO DE SAIR */}

          <TouchableOpacity
            style={styles.botaoSair}
            onPress={realizarLogout}
          >
            <Text style={styles.textoBotaoSair}>
              ↪ Sair da conta
            </Text>
          </TouchableOpacity>

        </ScrollView>

        <MenuInferior
          navigation={navigation}
          telaAtual="Perfil"
        />

      </View>
    </SafeAreaView>
  );
}


// TelaOcorrencia
function TelaOcorrencia({ navigation }) {
  const [ambiente, setAmbiente] = React.useState("Sala 03");
  const [equipamento, setEquipamento] = React.useState("Projetor");
  const [descricao, setDescricao] = React.useState(
    "O projetor da Sala 03 não está funcionando.",
  );
  const [categoria, setCategoria] = React.useState("Equipamento");


  function registrarOcorrencia() {
    if (!descricao.trim()) {
      Alert.alert(
        "Campo obrigatório",
        "Descreva o problema antes de registrar.",
      );
      return;
    }


    Alert.alert(
      "Ocorrência registrada!",
      "Sua ocorrência foi registrada com sucesso.",
      [
        {
          text: "OK",
          onPress: () => navigation.navigate("Inicio"),
        },
      ],
    );
  }


  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView
          contentContainerStyle={styles.conteudoInicio}
          showsVerticalScrollIndicator={false}
        >
          {/* CABEÇALHO */}
          <View style={styles.cabecalho}>
            <TouchableOpacity
              style={styles.botaoVoltarDetalhes}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.setaVoltar}>‹</Text>
            </TouchableOpacity>


            <Text style={styles.tituloCabecalho}>
              Registrar ocorrência
            </Text>
          </View>


          <Text style={styles.subtitulo}>
            Descreva o problema para que a equipe responsável possa
            acompanhá-lo.
          </Text>


          {/* AMBIENTE */}
          <Text style={styles.label}>Ambiente</Text>


          <View style={styles.input}>
            <Picker
              selectedValue={ambiente}
              onValueChange={setAmbiente}
            >
              <Picker.Item label="Sala 01" value="Sala 01" />
              <Picker.Item label="Sala 03" value="Sala 03" />
              <Picker.Item
                label="Laboratório de Informática 01"
                value="Laboratório de Informática 01"
              />
              <Picker.Item
                label="Laboratório de Informática 02"
                value="Laboratório de Informática 02"
              />
            </Picker>
          </View>


          {/* EQUIPAMENTO */}
          <Text style={styles.label}>Equipamento ou item</Text>


          <View style={styles.input}>
            <Picker
              selectedValue={equipamento}
              onValueChange={setEquipamento}
            >
              <Picker.Item label="Projetor" value="Projetor" />
              <Picker.Item
                label="Ar-condicionado"
                value="Ar-condicionado"
              />
              <Picker.Item label="Computador" value="Computador" />
              <Picker.Item label="Sistema de som" value="Sistema de som" />
              <Picker.Item label="Outro" value="Outro" />
            </Picker>
          </View>


          {/* DESCRIÇÃO */}
          <Text style={styles.label}>Descrição</Text>


          <TextInput
            style={[styles.input, { height: 103, textAlignVertical: "top" }]}
            placeholder="Descreva o problema encontrado..."
            placeholderTextColor="#82918A"
            value={descricao}
            onChangeText={setDescricao}
            multiline
          />


          {/* CATEGORIA */}
          <Text style={styles.label}>Categoria</Text>


          <View style={styles.input}>
            <Picker
              selectedValue={categoria}
              onValueChange={setCategoria}
            >
              <Picker.Item label="Equipamento" value="Equipamento" />
              <Picker.Item
                label="Infraestrutura"
                value="Infraestrutura"
              />
              <Picker.Item label="Limpeza" value="Limpeza" />
              <Picker.Item label="Outro" value="Outro" />
            </Picker>
          </View>


          {/* BOTÃO */}
          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={registrarOcorrencia}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Registrar ocorrência
            </Text>
          </TouchableOpacity>
        </ScrollView>


        <MenuInferior
          navigation={navigation}
          telaAtual="Ocorrencia"
        />
      </View>
    </SafeAreaView>
  );
}

// =====================================================
// TELA ADMINISTRADOR
// =====================================================

function TelaAdmin({ navigation }) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView
          contentContainerStyle={styles.conteudoInicio}
          showsVerticalScrollIndicator={false}
        >
          <Cabecalho
            navigation={navigation}
            titulo="Administração"
            voltar
          />

          <Text style={styles.tituloPagina}>Tela de administração</Text>

          <Text style={styles.subtituloOcorrencia}> Gerencie os ambientes, equipamentos e ocorrências do SCLAE. </Text>

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={() => navigation.navigate("AdicionarLaboratorios")}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Adicionar Laboratórios
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={() => navigation.navigate("AdicionarEquipamentos")}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Adicionar Equipamentos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={() => navigation.navigate("VisualizarProblemas")}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Visualizar Problemas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={() => navigation.navigate("VisualizarReservas")}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Reservas
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// =====================================================
// TELA VISUALIZAR RESERVAS -- ADMIN
// =====================================================

function TelaVisualizarReservas({ navigation }) {
  const [reservas, setReservas] = React.useState([]);
  const [carregando, setCarregando] = React.useState(true);

  React.useEffect(() => {
    const consulta = collection(db, "reservas");

    const unsubscribe = onSnapshot(
      consulta,
      (snapshot) => {
        const lista = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));

        lista.sort((a, b) =>
          (a.data || "").localeCompare(b.data || "") ||
          (a.inicio || 0) - (b.inicio || 0)
        );

        setReservas(lista);
        setCarregando(false);
      },
      (erro) => {
        console.log("Erro ao carregar reservas:", erro);

        Alert.alert(
          "Erro",
          "Não foi possível carregar as reservas."
        );

        setCarregando(false);
      }
    );

    return unsubscribe;
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>

        <ScrollView
          contentContainerStyle={styles.conteudoInicio}
          showsVerticalScrollIndicator={false}
        >

          <Cabecalho
            navigation={navigation}
            titulo="Reservas"
            voltar
          />

          <Text style={styles.tituloPagina}>
            Reservas dos docentes
          </Text>

          <Text style={styles.subtituloOcorrencia}>
            Acompanhe todas as reservas realizadas no sistema.
          </Text>

          {carregando ? (
            <Text>Carregando reservas...</Text>
          ) : reservas.length === 0 ? (
            <Text style={styles.subtituloOcorrencia}>
              Nenhuma reserva cadastrada.
            </Text>
          ) : (

            <ScrollView horizontal showsHorizontalScrollIndicator>

              <View style={{ minWidth: 620 }}>

                {/* CABEÇALHO DA PLANILHA */}

                <View style={styles.linhaPlanilha}>
                  <Text style={[styles.colunaPlanilha, { flex: 1.5 }]}>
                    Docente
                  </Text>

                  <Text style={[styles.colunaPlanilha, { flex: 1.5 }]}>
                    Sala
                  </Text>

                  <Text style={styles.colunaPlanilha}>
                    Hora Início
                  </Text>

                  <Text style={styles.colunaPlanilha}>
                    Hora Término
                  </Text>
                </View>

                {/* DADOS DAS RESERVAS */}

                {reservas.map((reserva) => (

                  <View
                    key={reserva.id}
                    style={styles.linhaDadosPlanilha}
                  >

                    <Text
                      style={[
                        styles.celulaPlanilha,
                        { flex: 1.5 }
                      ]}
                      numberOfLines={2}
                    >
                      {reserva.nomeDocente || "Nome não registrado"}
                    </Text>

                    <Text
                      style={[
                        styles.celulaPlanilha,
                        { flex: 1.5 }
                      ]}
                      numberOfLines={2}
                    >
                      {reserva.ambienteNome}
                    </Text>

                    <Text style={styles.celulaPlanilha}>
                      {reserva.horaInicial}
                    </Text>

                    <Text style={styles.celulaPlanilha}>
                      {reserva.horaFinal}
                    </Text>

                  </View>

                ))}

              </View>

            </ScrollView>
          )}

          <Text style={styles.subtituloOcorrencia}>
            Total de reservas: {reservas.length}
          </Text>

        </ScrollView>

      </View>
    </SafeAreaView>
  );
}


// =====================================================
// TELA GERENCIAR LABORATÓRIOS -- ADMIN
// =====================================================


function TelaAdicionarLaboratorios({ navigation }) {
  const [nome, setNome] = React.useState("");
  const [localizacao, setLocalizacao] = React.useState("");
  const [capacidade, setCapacidade] = React.useState("");
  const [equipamentos, setEquipamentos] = React.useState([]);

  const equipamentosDisponiveis = [
    "Computadores",
    "Projetor",
    "Ar-condicionado",
    "Quadro branco",
    "Impressora",
    "Televisão",
    "Microscópio",
    "Bancadas",
    "Cadeiras",
    "Mesas"
  ];

  const [laboratorios, setLaboratorios] = React.useState([]);
  const [editandoId, setEditandoId] = React.useState(null);



  function salvarLaboratorio() {
    if (!nome.trim() || !localizacao.trim() || !capacidade.trim()) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha o nome, a localização e a capacidade."
      );
      return;
    }

    const laboratorio = {
      id: editandoId ?? Date.now().toString(),
      nome: nome.trim(),
      localizacao: localizacao.trim(),
      capacidade: Number(capacidade),
      equipamentos: equipamentos,
    };

    if (
      !Number.isInteger(laboratorio.capacidade) ||
      laboratorio.capacidade <= 0
    ) {
      Alert.alert("Capacidade inválida", "Informe um número inteiro maior que zero.");
      return;
    }

    if (editandoId) {
      setLaboratorios((lista) =>
        lista.map((item) =>
          item.id === editandoId ? laboratorio : item
        )
      );
    } else {
      setLaboratorios((lista) => [...lista, laboratorio]);
    }

    limparFormulario();
  }

  function selecionarEquipamento(item) {
    setEquipamentos((lista) =>
      lista.includes(item)
        ? lista.filter((equipamento) => equipamento !== item)
        : [...lista, item]
    );
  }

  function limparFormulario() {
    setNome("");
    setLocalizacao("");
    setCapacidade("");
    setEquipamentos([]);
    setEditandoId(null);
  }

  function editarLaboratorio(laboratorio) {
    setNome(laboratorio.nome);
    setLocalizacao(laboratorio.localizacao);
    setCapacidade(String(laboratorio.capacidade));
    setEquipamentos(laboratorio.equipamentos || []);
    setEditandoId(laboratorio.id);
  }

  function excluirLaboratorio(id) {
    Alert.alert(
      "Excluir laboratório",
      "Deseja realmente excluir este laboratório?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            setLaboratorios((lista) =>
              lista.filter((item) => item.id !== id)
            );

            if (editandoId === id) {
              limparFormulario();
            }
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView
          contentContainerStyle={styles.conteudoInicio}
          showsVerticalScrollIndicator={false}
        >
          <Cabecalho
            navigation={navigation}
            titulo="Laboratórios"
            voltar
          />

          <Text style={styles.tituloPagina}>
            Adicionar laboratórios
          </Text>

          <Text style={styles.labelOcorrencia}>Nome do laboratório</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Laboratório de Informática 01"
            value={nome}
            onChangeText={setNome}
          />

          <Text style={styles.labelOcorrencia}>Localização</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Bloco A, sala 03"
            value={localizacao}
            onChangeText={setLocalizacao}
          />

          <Text style={styles.labelOcorrencia}>Capacidade</Text>
          <TextInput
            style={styles.input}
            placeholder="Quantidade de pessoas"
            value={capacidade}
            onChangeText={setCapacidade}
            keyboardType="number-pad"
          />

          <Text style={styles.labelOcorrencia}>Equipamentos</Text>

          <View style={styles.listaEquipamentos}>
            {equipamentosDisponiveis.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.itemEquipamento}
                onPress={() => selecionarEquipamento(item)}
              >
                <View style={[
                  styles.checkbox,
                  equipamentos.includes(item) && styles.checkboxSelecionado
                ]}>
                  {equipamentos.includes(item) && (
                    <Text style={styles.check}>⬛</Text>
                  )}
                </View>

                <Text style={styles.textoEquipamento}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={salvarLaboratorio}
          >
            <Text style={styles.textoBotaoPrincipal}>
              {editandoId ? "Salvar alterações" : "Cadastrar laboratório"}
            </Text>
          </TouchableOpacity>

          {editandoId && (
            <TouchableOpacity onPress={limparFormulario}>
              <Text style={styles.link}>Cancelar edição</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.tituloPagina}>
            Laboratórios cadastrados
          </Text>

          {laboratorios.length === 0 ? (
            <Text style={styles.subtituloOcorrencia}>
              Nenhum laboratório cadastrado nesta sessão.
            </Text>
          ) : (
            laboratorios.map((laboratorio) => (
              <View
                key={laboratorio.id}
                style={styles.cardReservaGrande}
              >
                <Text style={styles.reservaTitulo}>
                  {laboratorio.nome}

                </Text>

                <Text style={styles.reservaDescricao}>
                  Localização: {laboratorio.localizacao}
                </Text>

                <Text style={styles.reservaDescricao}>
                  Capacidade: {laboratorio.capacidade} pessoas
                </Text>

                <Text style={styles.reservaDescricao}>
                  Equipamentos: {laboratorio.equipamentos.join(", ") || "Nenhum informado"}
                </Text>

                <View style={{ flexDirection: "row", marginTop: 12 }}>
                  <TouchableOpacity
                    style={{ marginRight: 30 }}
                    onPress={() => editarLaboratorio(laboratorio)}
                  >
                    <Text style={styles.link}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => excluirLaboratorio(laboratorio.id)}
                  >
                    <Text style={{ color: "#C62828", fontWeight: "bold" }}>
                      Excluir
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// =====================================================
// EDIÇÃO DA RESERVA
// =====================================================


function TelaEditarReserva({ navigation, route }) {
  const reserva = route.params.reserva;

  const [data, setData] = React.useState(
    new Date(reserva.data + "T12:00:00")
  );

  const [inicio, setInicio] = React.useState(reserva.inicio);
  const [fim, setFim] = React.useState(reserva.fim);

  const [mostrarData, setMostrarData] = React.useState(false);
  const [mostrarInicio, setMostrarInicio] = React.useState(false);
  const [mostrarFim, setMostrarFim] = React.useState(false);

  function criarHora(minutos) {
    const hora = new Date();
    hora.setHours(Math.floor(minutos / 60));
    hora.setMinutes(minutos % 60);
    return hora;
  }

  function formatarHora(minutos) {
    return `String(Math.floor(minutos/60)).padStart(2,"0"):{String(minutos % 60).padStart(2, "0")}`;
  }

  async function salvarEdicao() {
    if (fim <= inicio) {
      Alert.alert("Horário inválido", "O horário final deve ser posterior ao inicial.");
      return;
    }

    try {
      const dataReserva = data.toISOString().split("T")[0];

      const consulta = query(
        collection(db, "reservas"),
        where("ambienteId", "==", reserva.ambienteId),
        where("data", "==", dataReserva)
      );

      const resultado = await getDocs(consulta);

      const conflito = resultado.docs.some((item) => {
        if (item.id === reserva.id) return false;

        const outra = item.data();

        return (
          inicio < outra.fim &&
          fim > outra.inicio
        );
      });

      if (conflito) {
        Alert.alert(
          "Horário indisponível",
          "Já existe outra reserva nesse horário."
        );
        return;
      }

      await updateDoc(doc(db, "reservas", reserva.id), {
        data: dataReserva,
        inicio,
        fim,
        horaInicial: formatarHora(inicio),
        horaFinal: formatarHora(fim),
        atualizadoEm: serverTimestamp(),
      });

      Alert.alert(
        "Reserva atualizada!",
        "As alterações foram salvas.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Reservas"),
          },
        ]
      );
    } catch (erro) {
      console.log("Erro ao editar:", erro);
      Alert.alert("Erro", "Não foi possível atualizar a reserva.");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView contentContainerStyle={styles.detalhesContainer}>
          <Cabecalho
            navigation={navigation}
            titulo="Editar reserva"
            voltar
          />

          <Text style={styles.tituloPagina}>
            {reserva.ambienteNome}
          </Text>

          <Text style={styles.labelReserva}>Data</Text>

          <TouchableOpacity
            style={styles.inputReserva}
            onPress={() => setMostrarData(true)}
          >
            <Text>{data.toLocaleDateString("pt-BR")}</Text>
          </TouchableOpacity>

          {mostrarData && (
            <DateTimePicker
              value={data}
              mode="date"
              minimumDate={new Date()}
              onChange={(event, selecionada) => {
                setMostrarData(false);
                if (selecionada) setData(selecionada);
              }}
            />
          )}

          <Text style={styles.labelReserva}>Horário inicial</Text>

          <TouchableOpacity
            style={styles.inputReserva}
            onPress={() => setMostrarInicio(true)}
          >
            <Text>{formatarHora(inicio)}</Text>
          </TouchableOpacity>

          {mostrarInicio && (
            <DateTimePicker
              value={criarHora(inicio)}
              mode="time"
              is24Hour
              onChange={(event, selecionada) => {
                setMostrarInicio(false);
                if (selecionada) {
                  setInicio(
                    selecionada.getHours() * 60 +
                    selecionada.getMinutes()
                  );
                }
              }}
            />
          )}

          <Text style={styles.labelReserva}>Horário final</Text>

          <TouchableOpacity
            style={styles.inputReserva}
            onPress={() => setMostrarFim(true)}
          >
            <Text>{formatarHora(fim)}</Text>
          </TouchableOpacity>

          {mostrarFim && (
            <DateTimePicker
              value={criarHora(fim)}
              mode="time"
              is24Hour
              onChange={(event, selecionada) => {
                setMostrarFim(false);
                if (selecionada) {
                  setFim(
                    selecionada.getHours() * 60 +
                    selecionada.getMinutes()
                  );
                }
              }}
            />
          )}

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={salvarEdicao}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Salvar alterações
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.outroAmbiente}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.textoOutroAmbiente}>
              Voltar sem salvar
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// =====================================================
// TELA GERENCIAR EQUIPAMENTOS -- ADMIN
// =====================================================


function TelaAdicionarEquipamentos({ navigation }) {
  const [nome, setNome] = React.useState("");
  const [quantidade, setQuantidade] = React.useState("");
  const [localizacao, setLocalizacao] = React.useState("");
  const [tipo, setTipo] = React.useState([]);

  const tiposEquipamentos = [
    "Exibição",
    "Informática",
    "Áudio",
    "Refrigeração",
    "Ventilação",
    "Superfícies de escrita",
    "Laboratórios ou esportes",
    "Carteiras/Bancas",
    "Mesas especias e acessíveis",
  ];

  const [equipamentos, setEquipamentos] = React.useState([]);
  const [editandoId, setEditandoId] = React.useState(null);



  function salvarEquipamento() {
    if (!nome.trim() || !localizacao.trim() || !quantidade.trim()) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha o nome, a localização e a quantidade."
      );
      return;
    }

    const equipamento = {
      id: editandoId ?? Date.now().toString(),
      nome: nome.trim(),
      localizacao: localizacao.trim(),
      quantidade: Number(quantidade),
      tipo: tipo,
    };

    if (
      !Number.isInteger(equipamento.quantidade) ||
      equipamento.quantidade <= 0
    ) {
      Alert.alert("Quantidade inválida", "Informe um número inteiro maior que zero.");
      return;
    }

    if (editandoId) {
      setEquipamentos((lista) =>
        lista.map((item) =>
          item.id === editandoId ? equipamento : item
        )
      );
    } else {
      setEquipamentos((lista) => [...lista, equipamento]);
    }

    limparFormulario();
  }

  function selecionarEquipamento(item) {
    setEquipamentos((lista) =>
      lista.includes(item)
        ? lista.filter((equipamento) => equipamento !== item)
        : [...lista, item]
    );
  }

  function limparFormulario() {
    setNome("");
    setLocalizacao("");
    setQuantidade("");
    setEquipamentos([]);
    setEditandoId(null);
  }

  function editarEquipamento(equipamento) {
    setNome(equipamento.nome);
    setLocalizacao(equipamento.localizacao);
    setQuantidade(String(equipamento.quantidade));
    setEquipamentos(equipamento.equipamentos || []);
    setEditandoId(equipamento.id);
  }

  function excluirEquipamento(id) {
    Alert.alert(
      "Excluir equipamento",
      "Deseja realmente excluir este equipamento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            setEquipamentos((lista) =>
              lista.filter((item) => item.id !== id)
            );

            if (editandoId === id) {
              limparFormulario();
            }
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tela}>
        <ScrollView
          contentContainerStyle={styles.conteudoInicio}
          showsVerticalScrollIndicator={false}
        >
          <Cabecalho
            navigation={navigation}
            titulo="Equipamentos"
            voltar
          />

          <Text style={styles.tituloPagina}>
            Adicionar equipamentos
          </Text>

          <Text style={styles.labelOcorrencia}>Nome do equipamento</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Computador"
            value={nome}
            onChangeText={setNome}
          />

          <Text style={styles.labelOcorrencia}>Localização</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Bloco A, sala 03"
            value={localizacao}
            onChangeText={setLocalizacao}
          />

          <Text style={styles.labelOcorrencia}>Quantidade</Text>
          <TextInput
            style={styles.input}
            placeholder="Quantidade de equipamentos"
            value={quantidade}
            onChangeText={setQuantidade}
            keyboardType="number-pad"
          />

          <Text style={styles.labelOcorrencia}>Equipamentos</Text>

          <View style={styles.listaEquipamentos}>
            {tiposEquipamentos.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.itemEquipamento}
                onPress={() => selecionarEquipamento(item)}
              >
                <View style={[
                  styles.checkbox,
                  equipamentos.includes(item) && styles.checkboxSelecionado
                ]}>
                  {equipamentos.includes(item) && (
                    <Text style={styles.check}>⬛</Text>
                  )}
                </View>

                <Text style={styles.textoEquipamento}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={salvarEquipamento}
          >
            <Text style={styles.textoBotaoPrincipal}>
              {editandoId ? "Salvar alterações" : "Cadastrar equipamento"}
            </Text>
          </TouchableOpacity>

          {editandoId && (
            <TouchableOpacity onPress={limparFormulario}>
              <Text style={styles.link}>Cancelar edição</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.tituloPagina}>
            Equipamentos cadastrados
          </Text>

          {equipamentos.length === 0 ? (
            <Text style={styles.subtituloOcorrencia}>
              Nenhum equipamento cadastrado nesta sessão.
            </Text>
          ) : (
            equipamentos.map((equipamento) => (
              <View
                key={equipamento.id}
                style={styles.cardReservaGrande}
              >
                <Text style={styles.reservaTitulo}>
                  {equipamento.nome}
                </Text>

                <Text style={styles.reservaDescricao}>
                  Localização: {equipamento.localizacao}
                </Text>

                <Text style={styles.reservaDescricao}>
                  Quantidade: {equipamento.quantidade}
                </Text>

                <Text style={styles.reservaDescricao}>
                  Equipamentos: {equipamento.equipamentos.join(", ") || "Nenhum informado"}
                </Text>

                <View style={{ flexDirection: "row", marginTop: 12 }}>
                  <TouchableOpacity
                    style={{ marginRight: 30 }}
                    onPress={() => editarEquipamento(equipamento)}
                  >
                    <Text style={styles.link}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => excluirEquipamento(equipamento.id)}
                  >
                    <Text style={{ color: "#C62828", fontWeight: "bold" }}>
                      Excluir
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}


// =====================================================
// NAVEGAÇÃO
// =====================================================


export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
          }}
        >
          {/* LOGIN E CADASTRO MANTIDOS */}


          <Stack.Screen name="Login" component={TelaLogin} />


          <Stack.Screen name="Cadastro" component={TelaCadastro} />


          {/* SISTEMA */}


          <Stack.Screen name="Inicio" component={TelaInicio} />


          <Stack.Screen name="Ambientes" component={TelaAmbientes} />


          <Stack.Screen
            name="DetalhesAmbiente"
            component={TelaDetalhesAmbiente}
          />


          <Stack.Screen name="Reservas" component={TelaReservas} />


          <Stack.Screen name="Perfil" component={TelaPerfil} />


          <Stack.Screen
            name="Ocorrencia"
            component={TelaOcorrencia}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="AdicionarLaboratorios"
            component={TelaAdicionarLaboratorios}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Admin"
            component={TelaAdmin}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="EditarReserva"
            component={TelaEditarReserva}
          />

          <Stack.Screen
            name="LoginAdmin"
            component={TelaLoginAdmin}
          />

          <Stack.Screen
            name="VisualizarReservas"
            component={TelaVisualizarReservas}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="AdicionarEquipamentos"
            component={TelaAdicionarEquipamentos}
            options={{ headerShown: false }}
          />

        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}


// =====================================================
// ESTILOS
// =====================================================



const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F5F7FA",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },

  tela: {
    flex: 1,
    backgroundColor: "#F8FAF9",
  },

  // LOGIN / CADASTRO

  formulario: {
    width: "100%",
    maxWidth: 400,
    marginTop: 25,
  },

  logo: {
    fontSize: 46,
    fontWeight: "bold",
    color: "#149E02",
    marginBottom: 12,
  },

  subtitulo: {
    fontSize: 17,
    lineHeight: 25,
    textAlign: "center",
    color: "#555",
    marginBottom: 15,
  },

  titulo: {
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#222",
  },

  label: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },

  input: {
    backgroundColor: "#FFF",
    minHeight: 56,
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 18,
    fontSize: 17,
    color: "#304039",
  },

  botao: {
    backgroundColor: "#149E02",
    minHeight: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 15,
  },

  textoBotao: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 18,
  },

  link: {
    color: "#149E02",
    textAlign: "center",
    marginTop: 14,
    fontWeight: "bold",
    fontSize: 16,
  },

  // CABEÇALHO

  conteudoInicio: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 100,
  },

  conteudoAmbientes: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 15,
  },

  cabecalho: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  logoArea: {
    flexDirection: "row",
    alignItems: "center",
  },

  logoIcone: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#177B4C",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  logoSimbolo: {
    color: "#FFF",
    fontSize: 16,
  },

  logoPequeno: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#177B4C",
  },

  perfilIcone: {
    width: 42,
    height: 42,
    borderRadius: 25,
    backgroundColor: "#E4F1E9",
    alignItems: "center",
    justifyContent: "center",
  },

  perfilTexto: {
    fontSize: 24,
    color: "#609B7A",
  },

  botaoVoltar: {
    width: 45,
    height: 45,
    justifyContent: "center",
    alignItems: "center",
  },

  setaVoltar: {
    fontSize: 40,
    color: "#333",
    lineHeight: 45,
  },

  tituloCabecalho: {
    flex: 1,
    fontSize: 21,
    fontWeight: "bold",
    color: "#26332D",
    marginLeft: 10,
  },

  // INÍCIO

  tituloSaudacao: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#26332D",
  },

  subtituloSaudacao: {
    color: "#737D77",
    fontSize: 16,
    lineHeight: 23,
    marginTop: 6,
    marginBottom: 22,
  },

  acoes: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 28,
  },

  cardAcao: {
    flex: 1,
    minHeight: 145,
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5EAE7",
    justifyContent: "center",
  },

  iconeAcao: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#E7F4EB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  iconeAcaoTexto: {
    color: "#278256",
    fontSize: 23,
    fontWeight: "bold",
  },

  textoAcao: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#37443E",
    lineHeight: 21,
  },

  tituloSecao: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#35423B",
    marginBottom: 13,
  },

  cardReserva: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 17,
    minHeight: 135,
    borderWidth: 1,
    borderColor: "#E5EAE7",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  reservaTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#35423B",
    lineHeight: 25,
  },

  reservaData: {
    fontSize: 15,
    color: "#727A76",
    marginTop: 8,
  },

  reservaDescricao: {
    fontSize: 15,
    color: "#727A76",
    marginTop: 8,
  },

  statusConfirmada: {
    backgroundColor: "#E7F5EB",
    borderRadius: 25,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 42,
  },

  statusTexto: {
    color: "#39805A",
    fontSize: 14,
    fontWeight: "bold",
  },

  // AMBIENTES

  instrucao: {
    fontSize: 15,
    lineHeight: 23,
    color: "#68736D",
    marginTop: 5,
    marginBottom: 16,
  },

  busca: {
    height: 50,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E0E6E2",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 12,
  },

  listaAmbientes: {
    paddingBottom: 100,
  },

  cardAmbiente: {
    backgroundColor: "#FFF",
    borderRadius: 15,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#E4E9E6",
  },

  linhaAmbiente: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  infoAmbiente: {
    flex: 1,
    paddingRight: 8,
  },

  nomeAmbiente: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#304039",
    lineHeight: 25,
  },

  detalheAmbiente: {
    fontSize: 14,
    color: "#6E7772",
    marginTop: 6,
  },

  equipamentos: {
    fontSize: 14,
    lineHeight: 21,
    color: "#6E7772",
    marginTop: 8,
  },

  statusAmbiente: {
    backgroundColor: "#E6F5EA",
    borderRadius: 25,
    paddingHorizontal: 12,
    paddingVertical: 9,
    minHeight: 40,
    alignSelf: "flex-start",
  },

  statusAmbienteTexto: {
    color: "#328157",
    fontSize: 13,
    fontWeight: "bold",
  },

  statusOcupado: {
    backgroundColor: "#FCEDE5",
  },

  statusOcupadoTexto: {
    color: "#B35D32",
  },

  statusManutencao: {
    backgroundColor: "#FFF7D9",
  },

  statusManutencaoTexto: {
    color: "#9B7B18",
  },

  botaoReservar: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: "#BBDDC8",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    paddingHorizontal: 12,
  },

  textoReservar: {
    color: "#28784D",
    fontSize: 16,
    fontWeight: "bold",
  },

  // DETALHES DO AMBIENTE

  detalhesContainer: {
    paddingHorizontal: 17,
    paddingTop: 15,
    paddingBottom: 35,
  },

  cabecalhoDetalhes: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  botaoVoltarDetalhes: {
    width: 45,
    height: 45,
    borderWidth: 1,
    borderColor: "#DFE7E2",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  nomeDetalhes: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#26332D",
  },

  espacoCabecalho: {
    width: 45,
  },

  statusDisponivel: {
    alignSelf: "flex-start",
    backgroundColor: "#E5F4E9",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 14,
    marginBottom: 20,
  },

  statusDisponivelTexto: {
    color: "#2D8051",
    fontSize: 14,
    fontWeight: "bold",
  },

  tituloEquipamentos: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#304039",
    marginBottom: 12,
  },

  listaEquipamentos: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 8,
  },

  itemEquipamento: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
  },
  iconeEquipamento: {
    fontSize: 19,
    color: "#547066",
    width: 30,
  },

  textoEquipamento: {
    fontSize: 15,
    color: "#53615B",
  },

  tituloSolicitar: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#304039",
    marginTop: 20,
    marginBottom: 14,
  },

  labelReserva: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#46534D",
    marginBottom: 8,
  },

  inputReserva: {
    minHeight: 55,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#DFE7E2",
    borderRadius: 11,
    paddingHorizontal: 14,
    justifyContent: "center",
    marginBottom: 13,
  },

  linhaHorario: {
    flexDirection: "row",
    gap: 10,
  },

  campoHorario: {
    flex: 1,
  },

  inputHorario: {
    minHeight: 55,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#DFE7E2",
    borderRadius: 11,
    paddingHorizontal: 12,
    justifyContent: "center",
  },

  botaoReservarAgora: {
    minHeight: 56,
    backgroundColor: "#287C50",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    paddingHorizontal: 15,
  },

  textoReservarAgora: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },

  tituloEstrutura: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#304039",
    marginTop: 22,
    marginBottom: 12,
  },

  infoEstrutura: {
    flexDirection: "row",
    gap: 9,
  },

  blocoInformacao: {
    flex: 1,
    backgroundColor: "#F1F6F3",
    borderRadius: 11,
    padding: 12,
    minHeight: 65,
  },

  tituloInformacao: {
    fontSize: 13,
    color: "#69756F",
    marginBottom: 5,
  },

  valorInformacao: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#304039",
  },

  outroAmbiente: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 18,
    minHeight: 45,
    justifyContent: "center",
  },

  textoOutroAmbiente: {
    color: "#287C50",
    fontSize: 16,
    fontWeight: "bold",
  },

  // RESERVAS

  tituloPagina: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#304039",
    marginTop: 18,
    marginBottom: 18,
  },

  cardReservaGrande: {
    backgroundColor: "#FFF",
    borderRadius: 15,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8E4",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  botaoPrincipal: {
    minHeight: 56,
    backgroundColor: "#287C50",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 17,
    paddingHorizontal: 15,
  },

  textoBotaoPrincipal: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 17,
    textAlign: "center",
  },

  // PERFIL

  cardPerfil: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E3E8E5",
  },

  avatar: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: "#E4F2E9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  avatarTexto: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#287C50",
  },

  nomePerfil: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#304039",
  },

  emailPerfil: {
    color: "#858D89",
    marginTop: 7,
    fontSize: 16,
  },

  // MENU INFERIOR

  menuInferior: {
    minHeight: 76,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#E7EBE9",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 8,
  },

  itemMenu: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
  },

  iconeMenu: {
    fontSize: 25,
    color: "#A2AAA6",
    marginBottom: 4,
  },

  textoMenu: {
    fontSize: 13,
    color: "#909894",
  },

  menuAtivo: {
    color: "#2C8053",
    fontWeight: "bold",
  },

  // OCORRÊNCIAS

  conteudoOcorrencia: {
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 100,
  },

  cabecalhoOcorrencia: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },

  botaoVoltarOcorrencia: {
    width: 45,
    height: 45,
    borderWidth: 1,
    borderColor: "#DFE7E2",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  tituloOcorrencia: {
    flex: 1,
    fontSize: 25,
    fontWeight: "bold",
    color: "#26332D",
  },

  subtituloOcorrencia: {
    fontSize: 16,
    lineHeight: 24,
    color: "#718078",
    marginBottom: 20,
  },

  labelOcorrencia: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 9,
  },

  seletorOcorrencia: {
    minHeight: 56,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#DFE7E2",
    borderRadius: 12,
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 18,
  },

  campoDescricao: {
    minHeight: 130,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#DFE7E2",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#304039",
    marginBottom: 20,
    textAlignVertical: "top",
  },

  botaoRegistrarOcorrencia: {
    backgroundColor: "#287C50",
    minHeight: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
    paddingHorizontal: 15,
  },

  textoBotaoRegistrarOcorrencia: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 17,
  },

  // PLANILHA DE RESERVAS

  linhaPlanilha: {
    flexDirection: "row",
    backgroundColor: "#287C50",
    paddingVertical: 15,
    paddingHorizontal: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },

  colunaPlanilha: {
    flex: 1,
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 5,
  },

  linhaDadosPlanilha: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8E4",
    alignItems: "center",
  },

  celulaPlanilha: {
    flex: 1,
    color: "#35423B",
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 5,
  },

  botaoSair: {
  minHeight: 56,
  backgroundColor: "#FFF",
  borderWidth: 1,
  borderColor: "#D9534F",
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
  marginTop: 25,
  paddingHorizontal: 15,
},

textoBotaoSair: {
  color: "#D9534F",
  fontSize: 17,
  fontWeight: "bold",
},

});




