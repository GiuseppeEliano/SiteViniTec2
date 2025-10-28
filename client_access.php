<?php

if (!isset($_GET['v'])) { die('Not found'); }
$v = $_GET['v'];

if ($v == 0) {
	session_start();
	$data = [];
	$data['email'] = $_SESSION['email'];

	header('Content-Type: application/json');
	echo json_encode($data);
} else if ($v == 1) {
	require_once 'config.php';
	require_once 'conexao.php';

	function validarCPF($cpf) {
		$cpf = preg_replace('/\D/', '', $cpf);
		if (preg_match('/^\d{11}$/', $cpf)) {
			return true;
		}
		return false;
	}

	function validarCNPJ($cnpj) {
		$cnpj = preg_replace('/\D/', '', $cnpj);
		if (preg_match('/^\d{14}$/', $cnpj)) {
			return true;
		}
		return false;
	}

	function validarEmail($email) {
		return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
	}

	function validarCelular($celular) {
		$celular = preg_replace('/\D/', '', $celular);
		return preg_match('/^\d{10,11}$/', $celular);
	}

	function validarCEP($cep) {
		$cep = preg_replace('/\D/', '', $cep);
		return preg_match('/^\d{5}-?\d{3}$/', $cep);
	}

	try {
		$pdo = new PDO("mysql:host=$servername;dbname=$database;charset=utf8", $user, $pass);
		$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

		if ($_SERVER['REQUEST_METHOD'] === 'POST') {
			$nome = $_POST['nome'] ?? '';
			$cpfcnpj = $_POST['cpfcnpj'] ?? '';
			$email = $_POST['email'] ?? '';
			$celular = $_POST['celular'] ?? '';
			$cep = $_POST['cep'] ?? '';
			$cidade = $_POST['cidade'] ?? '';
			$endereco = $_POST['endereco'] ?? '';
			$bairro = $_POST['bairro'] ?? '';
			$tipoAparelho = $_POST['tipoAparelho'] ?? '';
			$marca = $_POST['marca'] ?? '';
			$cor = $_POST['cor'] ?? '';
			$modelo = $_POST['modelo'] ?? '';
			$detalhes = $_POST['detalhes'] ?? '';
			$serie = $_POST['serie'] ?? '';
			$imei = $_POST['imei'] ?? '';
			$date = date('d-m-Y');
			$fonte = $_POST['fonte'] ?? '';
			$bateria = $_POST['bateria'] ?? '';
			$uid = date('YmdHis');

			if (validarCPF($cpfcnpj) || validarCNPJ($cpfcnpj)) {
				if (!validarEmail($email)) {
					echo 'Email inválido.';
					exit;
				}

				if (!validarCelular($celular)) {
					echo 'Número de celular inválido.';
					exit;
				}

				if (!validarCEP($cep)) {
					echo 'CEP inválido.';
					exit;
				}

				if ($tipoAparelho == "") {
					echo 'Selecione um dispositivo';
					exit;
				}

				if (strtolower($tipoAparelho) == "celular") {
					if (empty($marca) || empty($modelo) || empty($cor) || empty($detalhes) || empty($serie) || empty($imei)) {
						echo 'Preencha todas as informações necessárias';
					}
				}

				if (strtolower($tipoAparelho) == "tablet") {
					if (empty($marca) || empty($modelo) || empty($cor) || empty($detalhes) || empty($serie)) {
						echo 'Preencha todas as informações necessárias';
					}
				}

				if (strtolower($tipoAparelho) == "notebook") {
					if (empty($marca) || empty($modelo) || empty($cor) || empty($detalhes) || empty($serie) || empty($fonte) || empty($bateria)) {
						echo 'Preencha todas as informações necessárias';
					}
				}

				if (strtolower($tipoAparelho) == "desktop") {
					if (empty($marca) || empty($modelo) || empty($cor) || empty($detalhes) || empty($serie)) {
						echo 'Preencha todas as informações necessárias';
					}
				}

				$arquivos = $_FILES['arquivos'] ?? [];
				$nomesArquivos = [];
				if (!empty($arquivos['name'][0])) {
					$arquivosArray = [];
					ini_set('display_errors', 1);
					ini_set('display_startup_errors', 1);
					error_reporting(E_ALL);

					foreach ($arquivos['name'] as $index => $nomeArquivo) {
						$caminhoTemporario = $arquivos['tmp_name'][$index];
						$tamanhoArquivo = $arquivos['size'][$index];
						$tipoArquivo = $arquivos['type'][$index];

						if ($tamanhoArquivo > 2000000) {//2MB
							echo 'Arquivo '.$nomeArquivo.' é muito grande.';
							exit;
						}

						$extensao = pathinfo($nomeArquivo, PATHINFO_EXTENSION);
						$novoNome = date('YmdHis').'_'.$index.'.'.$extensao;
						$caminhoDestino = $_SERVER['DOCUMENT_ROOT'].'/@uploads/'.$novoNome;

						if (move_uploaded_file($caminhoTemporario, $caminhoDestino)) {
							$arquivosArray[] = $novoNome;
							$nomesArquivos[] = $novoNome;
						} else {
							echo 'Erro ao fazer upload do arquivo '.$nomeArquivo;
							exit;
						}
					}
				}

				$stmt = $pdo->prepare("INSERT INTO solicitarorcamento (
					id, 
					id_orcamento,
					nome, 
					cpfcnpj, 
					email, 
					celular, 
					cep, 
					cidade, 
					endereco, 
					bairro, 
					dispositivo, 
					marca, 
					modelo, 
					cor, 
					defeito, 
					serial, 
					imei, 
					fonte,
					bateria, 
					fotos,
					data 
				) VALUES (
					null, 
					?,
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?, 
					?,
					?,
					?,
					?,
					?,
					?
				)");
				$stmt->execute([
					$uid,
					$nome, 
					$cpfcnpj, 
					$email, 
					$celular, 
					$cep, 
					$cidade, 
					$endereco, 
					$bairro,
					$tipoAparelho, 
					$marca, 
					$modelo,
					$cor,
					$detalhes,
					$serie,
					$imei,
					$fonte, 
					$bateria,
					implode(',', $nomesArquivos),
					$date, 
				]);
				echo 'success#'.$uid;
			} else {
				echo 'CPF ou CNPJ inválido.';
			}
		} else {
			echo 'Método de requisição inválido.';
		}
	} catch (PDOException $e) {
		echo 'Erro: '.$e->getMessage();
	}
} else if ($v == 2) {
	require_once 'config.php';
	require_once 'conexao.php';
	header('Content-Type: application/json');

	try {
		$pdo = new PDO("mysql:host=$servername;dbname=$database;charset=utf8", $user, $pass);
		$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

		$ordemServico = isset($_POST['ordemServico']) ? $_POST['ordemServico'] : '';
		$cpfcnpj = isset($_POST['cpfcnpj']) ? $_POST['cpfcnpj'] : '';
		$operator = (strlen($ordemServico)>0) && (strlen($cpfcnpj)>0) ? "AND" : "OR";

		$sql = "SELECT id_orcamento, cpfcnpj, status FROM solicitarorcamento WHERE id_orcamento = ? ".$operator." cpfcnpj = ?";
		$stmt = $pdo->prepare($sql);

		$stmt->execute([$ordemServico, $cpfcnpj]);
		$data = $stmt->fetchAll(PDO::FETCH_ASSOC);

		if ($data) {
			echo json_encode($data);
		} else {
			echo json_encode(['message' => 'Nenhum resultado encontrado']);
		}
	} catch (PDOException $e) {
		echo json_encode(['error' => 'Erro: ' . $e->getMessage()]);
	}
}
?>

<script src="js/theme-toggle.js"></script>
    <script src="js/responsive-utils.js"></script>
    <script src="js/client_acess.js"></script>

    <script>
        // Funcionalidade mobile menu para cliente
        function toggleMobileMenu() {
            const sidebar = document.querySelector('.sidebar');
            sidebar.classList.toggle('show');
        }

        document.addEventListener('DOMContentLoaded', function() {
            const header = document.querySelector('header');
            if (!header.querySelector('.mobile-menu-toggle')) {
                const mobileToggle = document.createElement('button');
                mobileToggle.className = 'mobile-menu-toggle';
                mobileToggle.innerHTML = '☰';
                mobileToggle.onclick = toggleMobileMenu;
                header.appendChild(mobileToggle);
            }
        });
    </script>
</body>
</html>