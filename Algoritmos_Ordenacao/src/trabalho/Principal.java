package trabalho;

import java.awt.*;
import java.util.ArrayList;
import javax.swing.*;

public class Principal {

    // Lista que sofrerá alterações
    static ArrayList<Integer> lista = new ArrayList<>();

    //Cópia para manter os valores originais salvos para opção 5
    static ArrayList<Integer> listaOriginal = new ArrayList<>();

    //Variáveis para armazenar o tempo gasto em milissegundos
    static long tempoCounting = 0;
    static long tempoRadix = 0;

    public static void main(String[] args) {
        String opcao = ""; // declara e inicializa uma variável chamada opcao do tipo texto (String) com um valor vazio
        while (!opcao.equals("7")) {
            opcao = JOptionPane.showInputDialog(
                    "1 - Preencher Lista \n" +
                            "2 - Ordenar a Lista (Counting Sort) \n" +
                            "3 - Ordernar a Lista (Radix Sort) \n" +
                            "4 - Apresentar a lista ordenada \n" +
                            "5 - Apresentar a lista original \n" +
                            "6 - Apresentar os tempos \n" +
                            "7 - Sair"
            );

            if (opcao.equals("1")) {
                preencherLista();
            } else if (opcao.equals("2")) {
                // Só ordena se a lista tiver dados
                if (lista.isEmpty()) {
                    JOptionPane.showMessageDialog(null, "Preencha a lista primeiro!");
                    continue;
                }
                //Restaura a lista com os dados originais desordenados antes de testar o algoritmo
                restaurarListaOriginal();

                //Medição de tempo do Algoritmo 1
                long inicio = System.currentTimeMillis();
                countingSort(lista);
                long fim = System.currentTimeMillis();
                tempoCounting = fim - inicio;
                JOptionPane.showMessageDialog(null, "lista ordenada com Counting Sort!");
            } else if (opcao.equals("3")) {
                if (lista.isEmpty()) {
                    JOptionPane.showMessageDialog(null, "Preencha a lista primeiro!");
                    continue;
                }
                restaurarListaOriginal();

                //Mediação de tempo do Algoritmo 2
                long inicio = System.currentTimeMillis();
                radixSort(lista);
                long fim = System.currentTimeMillis();
                tempoRadix = fim - inicio;
                JOptionPane.showMessageDialog(null, "Lista ordenada com Radix Sort!");
            } else if (opcao.equals("4")) {
                apresentarLista(lista, "Lista Ordenada");
            } else if (opcao.equals("5")) {
                apresentarLista(listaOriginal, "Lista Original");
            } else if (opcao.equals("6")) {
                JOptionPane.showMessageDialog(null,
                        "Tempo Counting Sort:" + tempoCounting + "ms\n" +
                                "Tempo Radix Sort: " + tempoRadix + "ms"
                );
            }
        }
    }

    public static void apresentarLista(ArrayList<Integer> listaParaExibir, String titulo) {
        // 1. Cláusula de segurança caso a lista esteja vazia
        if (listaParaExibir.isEmpty()) {
            JOptionPane.showMessageDialog(null, titulo + "está vazia!");
            return; // Interrompe para não mostrar a caixa vazia embaixo
        }

        // 2. Converte a lista em texto formatado com vírgulas e quebras de linha elegantes
        StringBuilder textoFormato = new StringBuilder();
        for (int i = 0; i < listaParaExibir.size(); i++) {
            textoFormato.append(listaParaExibir.get(i));

            //Se não for o último elemento de toda a lista, adiciona a vírgula
            if (i < listaParaExibir.size() - 1) {
                textoFormato.append(", ");
            }
            // A cada 8 números inseridos, pula uma linha para não esticar a janela para o lado
            if ((i + 1) % 8 == 0) {
                textoFormato.append("\n");
            }
        }

        // 3. Cria uma área de texto compacta
        JTextArea areaTexto = new JTextArea(14, 48); // 14 linhas de altura por 48 colunas de largura
        areaTexto.setText(textoFormato.toString()); // Injeta o texto dos números
        areaTexto.setEditable(false); // Impede o usuário de apagar ou alterar os números na tela

        // Deixa o visual profissional: usa fonte de tamanho 13 onde todos os números ocupam o mesmo espaço
        areaTexto.setFont(new java.awt.Font("Monospaced", java.awt.Font.PLAIN, 13));

        // Adiciona uma pequena margem interna para o texto não ficar colado nas bordas da caixinha
        areaTexto.setMargin(new java.awt.Insets(10, 10, 10, 10));

        areaTexto.setCaretPosition(0); // Força a barra de rolagem a começar lá no topo da lista

        // 4. Coloca a área de texto dentro do painel de rolagem
        JScrollPane painelRolagem = new JScrollPane(
                areaTexto,
                JScrollPane.VERTICAL_SCROLLBAR_AS_NEEDED,
                JScrollPane.HORIZONTAL_SCROLLBAR_AS_NEEDED
        );

        // 5. Exibe apenas uma única caixa centralizada com o visual perfeito
        JOptionPane.showMessageDialog(
                null,
                painelRolagem,
                "Visualizador: " + titulo,
                JOptionPane.INFORMATION_MESSAGE
        );
    }

    public static void preencherLista() {
        lista.clear();
        listaOriginal.clear();

        //Abre uma caixa de texto grande para colar todos os números de uma vez
        String input = JOptionPane.showInputDialog(
                "Cole aqui a lista de números separados por espaço ou vírgula: \n" +
                        "(Exemplo: 432, 809, 213...)"
        );

        //Se o usuário cancelar ou não digitar nada, interrompe o processo
        if (input == null || input.trim().isEmpty()) { //.trim limpa os espaços em branco que o usuário pode ter digitado sem querer, o .isEmpty vai verificar se sobraram caracteres após limpeza.
            JOptionPane.showMessageDialog(null, "Nenhum número foi digitado.");
            return;
        }

        // Esse comando "limpa" o texto e separa os números por vírgulas ou espaços
        //Ele aceita formatos como "432, 809" ou "432 809"
        String[] numerosTexto = input.split("[,\\s]+");

        try {
            // Converte cada texto isolado em um número inteiro real e joga na lista
            for (String texto : numerosTexto) {
                if (!texto.trim().isEmpty()) {
                    int numero = Integer.parseInt(texto.trim());
                    lista.add(numero);
                }
            }
            //Salva a cópia idêntica na lista original de backup
            listaOriginal.addAll(lista);

            JOptionPane.showMessageDialog(null, "Sucesso! " + lista.size() + " números foram carregados no sistema.");
        } catch (NumberFormatException e) {
            //Se o usuário colar alguma letra ou caractere inválido, o Java avisa do erro
            JOptionPane.showMessageDialog(null,
                    "Erro: Certifique-se de digitar apenas números inteiros válidos!",
                    "Erro de Digitação",
                    JOptionPane.ERROR_MESSAGE
            );
            lista.clear();
            listaOriginal.clear();
        }
    }

    // Método auxiliar para garantir que o segundo algoritmo teste a lista bagunçada original, e não a que já foi ordenada pelo primeiro algoritmo.
    public static void restaurarListaOriginal() {
        lista.clear();
        lista.addAll(listaOriginal);
    }

    // Algoritmo 1: Counting Sort

    public static void countingSort(ArrayList<Integer> arr) {
        //Claúsula de guarda(guard clause): Se a lista não existir ou estiver vazia, encerra a função na hora para evitar erros.
        if (arr == null || arr.isEmpty()) return;

        // Bloco 1: Encontrar o maior número
        // Começa assumindo que o primeiro número o primeiro elemento (índice 0) é o maior de todos.
        int maximo = arr.get(0);

        // Percorre o resto da litsa (começando do índice 1) até o final.
        for (int i = 1; i < arr.size(); i++) {
            //Se encontrar qualquer número maior do que o 'maximo' atual...
            if (arr.get(i) > maximo) {
                //...atualiza a variável com esse novo valor mais alto.
                maximo = arr.get(i);
            }
        }

        //Bloco 2: Criar os Array Auxiliares
        //Instancia o array 'contador' do tamanho (maximo + 1) para guardar o placar de frequências.
        //Exemplo: Se o maior número for 960, o array terá tamanho 961 (índices de 0 a 960).
        int[] contador = new int[maximo + 1];
        // Cria o array de rascunho 'output' com o mesmo tamanho da lista original para organizar os números.
        int n = arr.size();
        int[] output = new int[n];

        //Bloco 3: Contar as frequências (as aparições)
        //Percorre cada elemento da lista original desordenada.
        for (int i = 0; i < arr.size(); i++) {
            //Usa o valor do próprio número como índice dentro do array 'contador' e soma +1
            contador[arr.get(i)]++;
        }

        //Bloco 4: Soma Acumulada
        //Transforma o placar de quantidades em coordenadas reais de posições limites.
        //Começa no índice 1 porque o índice 0 não tem vizinho à esquerda para somar.
        for (int i = 1; i < contador.length; i++) {
            contador[i] += contador[i - 1];
        }

        //Bloco 5: Montar o Rascunho (Output) de trás para frente
        //Ler a lista original de trás para frente garante que o algoritmo seja estável.
        // O loop começa na última posição válida (n - 1) e desce até a primeira (0).
        for (int i = n - 1; i >= 0; i--) {

            //pega o número completo da vez da lista original.
            int numeroAtual = arr.get(i);

            // Olha no mapa 'contador', pega o limite de posição daquele número e subtrai 1.
            //Coloca o número inteiro na vaga correta calculada dentro do rascunho
            output[contador[numeroAtual] - 1] = numeroAtual;

            //Diminui 1 no contador para que, em caso de empate, o próximo número idêntico vá para esquerda.
            contador[numeroAtual]--;
        }

        //Bloco 6: Copiar o rascunho ordenado de volta para a lista oficial
        //Percorre o rascunho e atualiza a lista original do índice 0 até o final.
        for (int i = 0; i < n; i++) {
          arr.set(i, output[i]);
        }
    }

    // Algoritmo 2: Radix Sort

    public static void radixSort(ArrayList<Integer> arr) {
        //Claúsula de guarda(guard clause)
        if (arr == null || arr.isEmpty()) return;

        // Passo 1: Descobre o maior número para saber até qual casa decimal vamos (unidade, dezena, centena...)
        int maximo = arr.get(0);
        for (int i = 1; i < arr.size(); i++) {
            if (arr.get(i) > maximo) {
                maximo = arr.get(i);
            }
        }
        // Passo 2: Loop das casas decimais.
        // 'exp' controla qual dígito estamos olhando. Começa em 1 (unidade), multiplica por 10 vira 10 (dezena), depois 100 (centena)...
        // O loop para quando 'maximo / exp' der 0 (significa que já passamos do último dígito do maior número).
        for (int exp = 1; maximo / exp > 0; exp *= 10) {
            //Chama a contagem focada no dígito da vez
            countingSortPorDigito(arr, exp);
        }
    }
    // Método auxiliar que faz a ordenação estável baseada em apenas UM dígito dos números
    private static void countingSortPorDigito(ArrayList<Integer> arr, int exp) {
        int n = arr.size();
        int[] output = new int[n]; // Array temporário para guardar a lista reorganizada desta rodada
        int[] contador = new int[10]; // Array auxiliar fixo de tamanho 10 (guarda contagens para dígitos de 0 a 9)

        // ETAPA A: Conta quantas vezes cada dígito (0 a 9) aparece na casa decimal atual (exp)
        for (int i = 0; i < n; i++) {
            // Isola o dígito desejado. Ex: Se o número for 432 e exp=10 (dezena), o dígito isolado será 3
            int digito = (arr.get(i) / exp) % 10;
            contador[digito]++; // Faz o placar na gaveta correspondente ao dígito
        }

        // ETAPA B: Soma cumulativa (acumulada). Transforma o placar em "coordenadas de posição".
        // Diz exatamente onde os números que terminam com aquele dígito devem começar a ser escritos no array final.
        for (int i = 1; i < 10; i++) {
            contador[i] += contador[i - 1];
        }

        // ETAPA C: Monta o array de saída (output) de trás para frente.
        // Ler de trás para frente garante que se dois números tiverem o mesmo dígito, quem veio antes continue antes (Estabilidade).
        for (int i = n - 1; i >= 0; i--) {
            int digito = (arr.get(i) / exp) % 10;
            // Coloca o número completo no índice correto do array temporário 'output'
            output[contador[digito] - 1] = arr.get(i);
            contador[digito]--; // Diminui o contador para que o próximo número com o mesmo dígito vá para a esquerda
        }

        // ETAPA D: Copia a lista ordenada por este dígito de volta para o ArrayList original
        for (int i = 0; i < n; i++) {
            arr.set(i, output[i]);
        }
    }
}
