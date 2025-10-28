--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9 (63f4182)
-- Dumped by pg_dump version 16.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: metodo_pagamento_tipo; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.metodo_pagamento_tipo AS ENUM (
    'dinheiro',
    'pix',
    'cartao_debito',
    'cartao_credito'
);


ALTER TYPE public.metodo_pagamento_tipo OWNER TO neondb_owner;

--
-- Name: pago_status; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.pago_status AS ENUM (
    'a_decidir',
    'sim',
    'nao'
);


ALTER TYPE public.pago_status OWNER TO neondb_owner;

--
-- Name: status_os_tipo; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.status_os_tipo AS ENUM (
    'orcamento',
    'pendente',
    'entregue',
    'aguardando_peca',
    'tecnica',
    'pronto',
    'avaliacao_garantia',
    'cancelada',
    'aguardando_aprovacao',
    'urgente',
    'devolucao_com_custo',
    'devolucao_sem_custo',
    'bancada_tecnico',
    'em_teste',
    'nao_apresentou_defeito',
    'nao_aprovado_devolucao',
    'rma_defeito',
    'sem_reparo',
    'servico_em_execucao',
    'garantia',
    'em_andamento',
    'concluido'
);


ALTER TYPE public.status_os_tipo OWNER TO neondb_owner;

--
-- Name: tema_tipo; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.tema_tipo AS ENUM (
    'claro',
    'escuro',
    'auto'
);


ALTER TYPE public.tema_tipo OWNER TO neondb_owner;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: cadastrocliente; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.cadastrocliente (
    id integer NOT NULL,
    nome character varying(60) NOT NULL,
    cpfcnpj character varying(24) NOT NULL,
    email character varying(60) NOT NULL,
    senha character varying(500) NOT NULL,
    celular character varying(15) NOT NULL,
    cep character varying(9) NOT NULL,
    cidade character varying(64) NOT NULL,
    endereco character varying(255) NOT NULL,
    bairro character varying(64) NOT NULL,
    parceiro character varying(10) DEFAULT 'não'::character varying,
    CONSTRAINT cadastrocliente_parceiro_check CHECK (((parceiro)::text = ANY ((ARRAY['sim'::character varying, 'não'::character varying])::text[])))
);


ALTER TABLE public.cadastrocliente OWNER TO neondb_owner;

--
-- Name: cadastrocliente_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.cadastrocliente_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cadastrocliente_id_seq OWNER TO neondb_owner;

--
-- Name: cadastrocliente_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.cadastrocliente_id_seq OWNED BY public.cadastrocliente.id;


--
-- Name: cadastrofuncionario; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.cadastrofuncionario (
    id integer NOT NULL,
    id_filial integer NOT NULL,
    id_unidade integer NOT NULL,
    cpfcnpj character varying(24) NOT NULL,
    email character varying(60) NOT NULL,
    cargo character varying(60) NOT NULL,
    senha character varying(500) NOT NULL,
    telefone character varying(15) NOT NULL,
    twofa character varying(10) DEFAULT 'não'::character varying,
    twofa_code character varying(50),
    status character varying(10) DEFAULT 'ativo'::character varying,
    nome character varying(255),
    tema public.tema_tipo DEFAULT 'claro'::public.tema_tipo,
    CONSTRAINT cadastrofuncionario_status_check CHECK (((status)::text = ANY ((ARRAY['ativo'::character varying, 'inativo'::character varying])::text[]))),
    CONSTRAINT cadastrofuncionario_twofa_check CHECK (((twofa)::text = ANY ((ARRAY['sim'::character varying, 'não'::character varying])::text[])))
);


ALTER TABLE public.cadastrofuncionario OWNER TO neondb_owner;

--
-- Name: cadastrofuncionario_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.cadastrofuncionario_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cadastrofuncionario_id_seq OWNER TO neondb_owner;

--
-- Name: cadastrofuncionario_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.cadastrofuncionario_id_seq OWNED BY public.cadastrofuncionario.id;


--
-- Name: cadastroos; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.cadastroos (
    id integer NOT NULL,
    id_os integer NOT NULL,
    id_filial integer NOT NULL,
    id_unidade integer NOT NULL,
    cpfcnpj character varying(24) NOT NULL,
    dispositivo character varying(255) NOT NULL,
    marca character varying(255) NOT NULL,
    modelo character varying(255) NOT NULL,
    cor character varying(255) NOT NULL,
    pin character varying(255) NOT NULL,
    serial character varying(255) NOT NULL,
    imei character varying(255) NOT NULL,
    aparelho_liga character varying(10) NOT NULL,
    fonte character varying(10) DEFAULT 'não'::character varying,
    bateria character varying(10) DEFAULT 'não'::character varying,
    checklist character varying(255),
    status public.status_os_tipo NOT NULL,
    defeito character varying(512) NOT NULL,
    fotos character varying(1000) NOT NULL,
    diagnostico text NOT NULL,
    observacao text NOT NULL,
    data timestamp without time zone NOT NULL,
    usuario integer NOT NULL,
    pago public.pago_status DEFAULT 'a_decidir'::public.pago_status,
    metodo_pagamento public.metodo_pagamento_tipo,
    parcelas integer DEFAULT 1,
    valor_total numeric(10,2) DEFAULT 0.00,
    valor_pago numeric(10,2) DEFAULT 0.00,
    valor_restante numeric(10,2) DEFAULT 0.00,
    CONSTRAINT cadastroos_aparelho_liga_check CHECK (((aparelho_liga)::text = ANY ((ARRAY['sim'::character varying, 'não'::character varying])::text[]))),
    CONSTRAINT cadastroos_bateria_check CHECK (((bateria)::text = ANY ((ARRAY['sim'::character varying, 'não'::character varying])::text[]))),
    CONSTRAINT cadastroos_fonte_check CHECK (((fonte)::text = ANY ((ARRAY['sim'::character varying, 'não'::character varying])::text[])))
);


ALTER TABLE public.cadastroos OWNER TO neondb_owner;

--
-- Name: cadastroos_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.cadastroos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cadastroos_id_seq OWNER TO neondb_owner;

--
-- Name: cadastroos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.cadastroos_id_seq OWNED BY public.cadastroos.id;


--
-- Name: cadastrovendas; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.cadastrovendas (
    id integer NOT NULL,
    id_filial integer NOT NULL,
    id_unidade integer NOT NULL,
    cpfcnpj character varying(24) NOT NULL,
    status character varying(20) DEFAULT 'pendente'::character varying NOT NULL,
    metodo_pagamento character varying(50) NOT NULL,
    valor_total numeric(10,2) DEFAULT 0 NOT NULL,
    valor_pago numeric(10,2) DEFAULT 0,
    desconto_total numeric(10,2) DEFAULT 0,
    pre_venda character varying(10) DEFAULT 'não'::character varying,
    data timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    usuario integer NOT NULL,
    parcelas integer DEFAULT 1,
    CONSTRAINT cadastrovendas_pre_venda_check CHECK (((pre_venda)::text = ANY ((ARRAY['sim'::character varying, 'não'::character varying])::text[]))),
    CONSTRAINT cadastrovendas_status_check CHECK (((status)::text = ANY ((ARRAY['pago_total'::character varying, 'pago_parcial'::character varying, 'pendente'::character varying, 'negociacao'::character varying, 'cancelado'::character varying])::text[])))
);


ALTER TABLE public.cadastrovendas OWNER TO neondb_owner;

--
-- Name: cadastrovendas_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.cadastrovendas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cadastrovendas_id_seq OWNER TO neondb_owner;

--
-- Name: cadastrovendas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.cadastrovendas_id_seq OWNED BY public.cadastrovendas.id;


--
-- Name: estoque; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.estoque (
    id integer NOT NULL,
    id_estoque integer NOT NULL,
    id_filial integer NOT NULL,
    id_unidade integer NOT NULL,
    nome_produto character varying(255) NOT NULL,
    custo numeric(10,2) NOT NULL,
    preco numeric(10,2) NOT NULL,
    quantidade integer,
    imei character varying(255),
    data timestamp without time zone NOT NULL,
    usuario integer NOT NULL,
    tipo character varying(20) NOT NULL,
    CONSTRAINT estoque_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['produto/serviço'::character varying, 'aparelho'::character varying])::text[])))
);


ALTER TABLE public.estoque OWNER TO neondb_owner;

--
-- Name: estoque_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.estoque_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.estoque_id_seq OWNER TO neondb_owner;

--
-- Name: estoque_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.estoque_id_seq OWNED BY public.estoque.id;


--
-- Name: filiais; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.filiais (
    id integer NOT NULL,
    nome character varying(255) NOT NULL,
    status character varying(10) DEFAULT 'ativa'::character varying,
    data timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT filiais_status_check CHECK (((status)::text = ANY ((ARRAY['ativa'::character varying, 'inativa'::character varying])::text[])))
);


ALTER TABLE public.filiais OWNER TO neondb_owner;

--
-- Name: filiais_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.filiais_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.filiais_id_seq OWNER TO neondb_owner;

--
-- Name: filiais_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.filiais_id_seq OWNED BY public.filiais.id;


--
-- Name: itensos; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.itensos (
    id integer NOT NULL,
    id_os integer NOT NULL,
    id_estoque integer NOT NULL,
    quantidade integer DEFAULT 1 NOT NULL,
    preco_unitario numeric(10,2) NOT NULL,
    desconto numeric(5,2) DEFAULT 0.00,
    valor_total numeric(10,2) NOT NULL
);


ALTER TABLE public.itensos OWNER TO neondb_owner;

--
-- Name: itensos_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.itensos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.itensos_id_seq OWNER TO neondb_owner;

--
-- Name: itensos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.itensos_id_seq OWNED BY public.itensos.id;


--
-- Name: itensvendas; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.itensvendas (
    id integer NOT NULL,
    id_venda integer NOT NULL,
    nome_produto character varying(255) NOT NULL,
    preco_unitario numeric(10,2) NOT NULL,
    quantidade integer DEFAULT 1 NOT NULL,
    desconto numeric(10,2) DEFAULT 0,
    valor_total numeric(10,2) NOT NULL
);


ALTER TABLE public.itensvendas OWNER TO neondb_owner;

--
-- Name: itensvendas_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.itensvendas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.itensvendas_id_seq OWNER TO neondb_owner;

--
-- Name: itensvendas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.itensvendas_id_seq OWNED BY public.itensvendas.id;


--
-- Name: logs; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.logs (
    id integer NOT NULL,
    log_acao text NOT NULL,
    usuario integer NOT NULL,
    data timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    secao character varying(50) DEFAULT 'Sistema'::character varying NOT NULL
);


ALTER TABLE public.logs OWNER TO neondb_owner;

--
-- Name: logs_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.logs_id_seq OWNER TO neondb_owner;

--
-- Name: logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.logs_id_seq OWNED BY public.logs.id;


--
-- Name: unidades; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.unidades (
    id integer NOT NULL,
    id_filial integer NOT NULL,
    nome character varying(255) NOT NULL,
    status character varying(10) DEFAULT 'ativa'::character varying,
    data timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    cnpj character varying(18),
    token_nf character varying(500),
    token character varying(500),
    CONSTRAINT unidades_status_check CHECK (((status)::text = ANY ((ARRAY['ativa'::character varying, 'inativa'::character varying])::text[])))
);


ALTER TABLE public.unidades OWNER TO neondb_owner;

--
-- Name: unidades_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.unidades_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.unidades_id_seq OWNER TO neondb_owner;

--
-- Name: unidades_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.unidades_id_seq OWNED BY public.unidades.id;


--
-- Name: cadastrocliente id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrocliente ALTER COLUMN id SET DEFAULT nextval('public.cadastrocliente_id_seq'::regclass);


--
-- Name: cadastrofuncionario id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrofuncionario ALTER COLUMN id SET DEFAULT nextval('public.cadastrofuncionario_id_seq'::regclass);


--
-- Name: cadastroos id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastroos ALTER COLUMN id SET DEFAULT nextval('public.cadastroos_id_seq'::regclass);


--
-- Name: cadastrovendas id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrovendas ALTER COLUMN id SET DEFAULT nextval('public.cadastrovendas_id_seq'::regclass);


--
-- Name: estoque id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.estoque ALTER COLUMN id SET DEFAULT nextval('public.estoque_id_seq'::regclass);


--
-- Name: filiais id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.filiais ALTER COLUMN id SET DEFAULT nextval('public.filiais_id_seq'::regclass);


--
-- Name: itensos id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.itensos ALTER COLUMN id SET DEFAULT nextval('public.itensos_id_seq'::regclass);


--
-- Name: itensvendas id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.itensvendas ALTER COLUMN id SET DEFAULT nextval('public.itensvendas_id_seq'::regclass);


--
-- Name: logs id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.logs ALTER COLUMN id SET DEFAULT nextval('public.logs_id_seq'::regclass);


--
-- Name: unidades id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.unidades ALTER COLUMN id SET DEFAULT nextval('public.unidades_id_seq'::regclass);


--
-- Data for Name: cadastrocliente; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.cadastrocliente (id, nome, cpfcnpj, email, senha, celular, cep, cidade, endereco, bairro, parceiro) FROM stdin;
3	Novo nome teste	789.123.456-12	novonometeste@gmail.com	$2y$10$j5Ct1Ygu3rr0C6nvXSMPEeXv/dHw6lZYSNRKQ7TVwy1ORlt4RTaf.	411313133	31231-221	cidade x	endereco x	bairro x	não
1	nome sobrenome	147.258.369-03	email@email.com	$2y$10$Fcv1y88u5kJDi0tfJ5TkA.WLPKWaDgQd/PqHUfQsV3Plvn.ffiHw2	(22) 22222-2222	22222-222	cidade	endereco	bairro	não
2	brunin silva	654.321.987-45	brunin@silva.com	$2y$10$8fqbjoFwja9AgAolVMzZVOTxp5vPz/N1VJbLCk4Zv.2xe3ZoTPAjy	88888888777	11412412	cidade brunin	enderedo do brunin	bairro brunin	não
\.


--
-- Data for Name: cadastrofuncionario; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.cadastrofuncionario (id, id_filial, id_unidade, cpfcnpj, email, cargo, senha, telefone, twofa, twofa_code, status, nome, tema) FROM stdin;
3	1	3	22222222223	gui@gui.com	rh	$2y$10$JsnRjD6dcuiLBj9UrHfjWepzvqMyP9Qb/dozCkHSP/5JG8PCKinRq	(55) 55555-5555	não	\N	ativo	nome guiw	claro
2	1	3	11111111111	email@email.com	administrador	$2y$10$.Sd2g1c3uhO/ESi37/7dfeV0AgcEYyPJ0FAUVmxUMDTaDt/0YeJQe	(22) 22222-2222	não	\N	inativo	nome email	claro
1	1	2	12345678900	funcionario@vinitec.com	Técnico	$2y$10$0RuT0GwZX1DLLUf5cmahKe6VABx7tey2jgbJyv0jQ2h2psBn8qGkW	(11) 3333-3333	não	5795c9d573fea614bec32f63d1487512	ativo	nome funcionario	claro
\.


--
-- Data for Name: cadastroos; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.cadastroos (id, id_os, id_filial, id_unidade, cpfcnpj, dispositivo, marca, modelo, cor, pin, serial, imei, aparelho_liga, fonte, bateria, checklist, status, defeito, fotos, diagnostico, observacao, data, usuario, pago, metodo_pagamento, parcelas, valor_total, valor_pago, valor_restante) FROM stdin;
1	1	1	2	147.258.369-03	desktop	marca	modelo	cor	1234pin	numeroserie		sim	não	não	\N	pendente	defeito			observacoes	2025-09-06 20:07:42	1	a_decidir	\N	1	0.00	0.00	0.00
2	2	1	2	654.321.987-45	notebook	marca	modelo	cor	1234a	numserie123		sim	não	não	\N	pendente	defeito			sem obs	2025-09-11 06:09:13	1	a_decidir	\N	1	0.00	0.00	0.00
3	3	1	2	654.321.987-45	notebook	marca	modelo	cor2	pin	numserie2		sim	sim	não	\N	pendente	def				2025-09-11 06:34:47	1	a_decidir	\N	1	0.00	0.00	0.00
4	4	1	2	789.123.456-12	celular	marca nova	modelo novo	cor nova	pin novo	num123 novo	912313123123123	sim	não	não	\N	aguardando_aprovacao	defeito novo			obs nova	2025-09-19 21:13:49	1	nao	cartao_credito	5	264.22	10.00	254.22
5	5	1	2	789.123.456-12	celular	marca nova	modelo novo	cor nova	pin novo	num123 novo	912313123123123	sim	não	não	\N	aguardando_aprovacao	defeito novo			obs nova	2025-09-19 21:17:19	1	nao	cartao_credito	5	264.22	10.00	254.22
6	6	1	2	789.123.456-12	celular	marca nova	modelo novo	cor nova	pin novo	num123 novo	912313123123123	sim	não	não	\N	aguardando_aprovacao	defeito novo			obs nova	2025-09-19 21:25:07	1	nao	cartao_credito	5	264.22	10.00	254.22
7	7	1	2	789.123.456-12	celular	marca nova	modelo novo	cor nova	pin novo	num123 novo	912313123123123	sim	não	não	\N	aguardando_aprovacao	defeito novo			obs nova	2025-09-19 21:31:39	1	nao	cartao_credito	5	264.22	10.00	254.22
8	8	1	2	789.123.456-12	celular	marca nova2	modelo novo2	cor nova2	pin novo	num123 novo	912313123123123	sim	não	não	\N	pendente	defeito novo2			obs nova	2025-09-19 21:39:23	1	a_decidir	\N	1	0.00	0.00	0.00
\.


--
-- Data for Name: cadastrovendas; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.cadastrovendas (id, id_filial, id_unidade, cpfcnpj, status, metodo_pagamento, valor_total, valor_pago, desconto_total, pre_venda, data, usuario, parcelas) FROM stdin;
6	1	2	789.123.456-12	pago_total	boleto	6.00	0.00	0.00	não	2025-09-19 23:19:08.470063	1	1
1	1	2	147.258.369-03	negociacao	cartao_credito	20.00	5.00	0.00	sim	2025-09-06 21:00:54.776732	1	7
2	1	2	789.123.456-12	pendente	cartao_credito	20.00	10.00	0.00	não	2025-09-19 23:03:52.195309	1	11
5	1	2	789.123.456-12	pendente	boleto	0.00	0.00	0.00	não	2025-09-19 23:14:40.465965	1	1
4	1	2	789.123.456-12	pendente	boleto	0.00	0.00	0.00	não	2025-09-19 23:12:05.555166	1	1
3	1	2	789.123.456-12	pendente	boleto	0.00	0.00	0.00	não	2025-09-19 23:08:00.702642	1	1
\.


--
-- Data for Name: estoque; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.estoque (id, id_estoque, id_filial, id_unidade, nome_produto, custo, preco, quantidade, imei, data, usuario, tipo) FROM stdin;
6	1	1	2	prod	10.00	20.00	1	\N	2025-09-06 20:54:11.728126	1	produto/serviço
7	2	1	2	teste	55.55	6.00	1	\N	2025-09-13 00:26:59.113374	1	produto/serviço
8	3	1	2	v2	111.12	222.22	\N	125151231231	2025-09-13 00:28:24.621543	1	aparelho
\.


--
-- Data for Name: filiais; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.filiais (id, nome, status, data) FROM stdin;
1	ViniTec Matriz	ativa	2025-09-06 03:48:00.123699
2	GSPP Filial	ativa	2025-09-06 03:59:33.013334
\.


--
-- Data for Name: itensos; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.itensos (id, id_os, id_estoque, quantidade, preco_unitario, desconto, valor_total) FROM stdin;
4	7	6	2	20.00	10.00	30.00
5	7	7	1	6.00	0.00	6.00
6	7	8	1	222.22	0.00	222.22
\.


--
-- Data for Name: itensvendas; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.itensvendas (id, id_venda, nome_produto, preco_unitario, quantidade, desconto, valor_total) FROM stdin;
61	6	teste	6.00	1	0.00	6.00
44	1	prod	20.00	1	0.00	20.00
45	2	prod	20.00	1	0.00	20.00
\.


--
-- Data for Name: logs; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.logs (id, log_acao, usuario, data, secao) FROM stdin;
34	Editou venda ID #6. Dados da venda: status (pago_parcial → negociacao)	1	2025-09-20 05:12:27.493698	Vendas e Produtos
35	Editou venda ID #6. Dados da venda: status (negociacao → pago_total)	1	2025-09-20 05:12:34.669266	Vendas e Produtos
36	Editou venda ID #6. Dados da venda: status (pago_total → pago_parcial)	1	2025-09-20 05:12:42.480098	Vendas e Produtos
37	Editou venda ID #6. Dados da venda: status (pago_parcial → pendente)	1	2025-09-20 05:12:49.564309	Vendas e Produtos
38	Editou venda ID #6. Dados da venda: status (pendente → pago_parcial)	1	2025-09-20 05:12:56.079946	Vendas e Produtos
39	Editou ordem de serviço ID #8. Alterações: status (bancada_tecnico → pendente)	1	2025-09-21 01:55:56.434612	Ordem de Serviço
40	Editou venda ID #6. Dados da venda: status (pago_parcial → pago_total)	1	2025-09-21 02:09:40.836982	Vendas e Produtos
2	Editou venda ID #1. Dados da venda: status (pago_parcial → cancelado), parcelas (5 → 3)	2	2025-09-15 04:00:32.927935	Ordem de Serviço
3	Editou venda ID #1. Dados da venda: status (cancelado → negociacao)	2	2025-09-15 04:02:41.606965	Ordem de Serviço
4	Editou usuário ID #2. Alterações: status (ativo → inativo)	2	2025-09-15 04:02:58.069816	Usuários
5	Editou ordem de serviço ID #3. Alterações: cor (cor → cor2), serial (numserie → numserie2)	2	2025-09-15 04:03:27.129052	Ordem de Serviço
1	Editou venda ID #1. Dados da venda: parcelas (4 → 5)Editou venda ID #1. Dados da venda: parcelas (4 → 5)Editou venda ID #1. Dados da venda: parcelas (4 → 5)Editou venda ID #1. Dados da venda: parcelas (4 → 5)Editou venda ID #1. Dados da venda: parcelas (4 → 5)Editou venda ID #1. Dados da venda: parcelas (4 → 5)Editou venda ID #1. Dados da venda: parcelas (4 → 5)	2	2025-09-15 04:00:05.469224	Ordem de Serviço
6	Editou venda ID #1. Dados da venda: parcelas (3 → 7)	2	2025-09-15 04:57:08.604025	Vendas e Produtos
7	Editou item do estoque ID #3. Alterações: custo (111.11 → 111.12)	2	2025-09-15 04:58:30.688867	Estoque
8	Editou venda ID #1. Dados da venda: valor_total (80.00 → 20) | Produtos: Alterado produto prod: Qtd (4 → 1)	1	2025-09-16 02:08:01.83448	Vendas e Produtos
9	Criou ordem de serviço ID #7 para cliente Novo nome teste - Dispositivo: celular marca nova modelo novo	1	2025-09-19 21:31:41.228975	Ordem de Serviço
10	Criou ordem de serviço ID #8 para cliente Novo nome teste - Dispositivo: celular marca nova modelo novo	1	2025-09-19 21:39:24.609092	Ordem de Serviço
11	Editou ordem de serviço ID #8. Alterações: pago (nao → a_decidir), metodo_pagamento (cartao_credito → ), parcelas (5 → 1), valor_total (246.22 → 0), valor_pago (10.00 → 0), valor_restante (236.22 → 0)	1	2025-09-19 21:49:21.770887	Ordem de Serviço
12	Editou venda ID #1. Dados da venda: valor_total (20.00 → 26) | Produtos: Adicionado produto: teste (Qtd: 1, Preço: R$ 6)	1	2025-09-19 22:26:32.263907	Vendas e Produtos
13	Editou venda ID #1. Dados da venda: valor_total (26.00 → 20) | Produtos: Removido produto: teste	1	2025-09-19 22:26:50.039716	Vendas e Produtos
14	Removeu item 'v2' (Qtd: 1) da OS ID #8	1	2025-09-19 22:42:24.981637	Ordem de Serviço
15	Editou ordem de serviço ID #8. Alterações: valor_total (16.00 → 0)	1	2025-09-19 22:42:33.920402	Ordem de Serviço
16	Criou venda ID #2 para cliente Novo nome teste - Valor: R$ 20 - Produtos: prod	1	2025-09-19 23:03:52.81222	Vendas e Produtos
17	Criou venda ID #3 para cliente Novo nome teste - Valor: R$ 20 - Produtos: prod	1	2025-09-19 23:08:01.348005	Vendas e Produtos
18	Criou venda ID #4 para cliente Novo nome teste - Valor: R$ 20 - Produtos: prod	1	2025-09-19 23:12:06.202324	Vendas e Produtos
19	Criou venda ID #5 para cliente Novo nome teste - Valor: R$ 20 - Produtos: prod	1	2025-09-19 23:14:41.14147	Vendas e Produtos
20	Criou venda ID #6 para cliente Novo nome teste - Valor: R$ 20 - Produtos: prod	1	2025-09-19 23:19:09.155712	Vendas e Produtos
21	Removeu item 'prod' (Qtd: 1) da OS ID #8	1	2025-09-20 00:10:44.26198	Ordem de Serviço
22	Removeu item 'teste' (Qtd: 1) da OS ID #8	1	2025-09-20 03:29:52.687044	Ordem de Serviço
23	Removeu item 'prod' (Qtd: 1) da OS ID #8	1	2025-09-20 04:35:17.764572	Ordem de Serviço
24	Editou venda ID #6. Dados da venda: valor_total (0.00 → 20) | Produtos: Adicionado produto: prod (Qtd: 1, Preço: R$ 20)	1	2025-09-20 04:45:08.981608	Vendas e Produtos
25	Editou venda ID #6. Dados da venda: valor_total (0.00 → 6) | Produtos: Adicionado produto: teste (Qtd: 1, Preço: R$ 6)	1	2025-09-20 04:48:07.726252	Vendas e Produtos
26	Editou ordem de serviço ID #8. Alterações: cor (cor nova → cor nova2)	1	2025-09-20 04:57:22.970316	Ordem de Serviço
27	Editou ordem de serviço ID #8. Alterações: defeito (defeito novo → defeito novo2)	1	2025-09-20 04:57:33.840856	Ordem de Serviço
28	Editou ordem de serviço ID #8. Alterações: marca (marca nova → marca nova2)	1	2025-09-20 04:59:46.062599	Ordem de Serviço
29	Editou ordem de serviço ID #8. Alterações: modelo (modelo novo → modelo novo2)	1	2025-09-20 05:01:12.153386	Ordem de Serviço
30	Editou venda ID #6. Dados da venda: status (pendente → pago_parcial)	1	2025-09-20 05:11:42.105852	Vendas e Produtos
31	Editou venda ID #6. Dados da venda: status (pago_parcial → negociacao)	1	2025-09-20 05:11:54.418498	Vendas e Produtos
32	Editou venda ID #6. Dados da venda: status (negociacao → cancelado)	1	2025-09-20 05:12:04.30016	Vendas e Produtos
33	Editou venda ID #6. Dados da venda: status (cancelado → pago_parcial)	1	2025-09-20 05:12:13.084805	Vendas e Produtos
\.


--
-- Data for Name: unidades; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.unidades (id, id_filial, nome, status, data, cnpj, token_nf, token) FROM stdin;
1	1	Unidade Principal	ativa	2025-09-06 03:48:00.123699	\N	\N	\N
2	1	Unidade Secundária	ativa	2025-09-06 03:57:18.394301	\N	\N	\N
3	1	Unidade Terciária	ativa	2025-09-06 03:57:18.394301	\N	\N	\N
4	2	GSPP Unidade	ativa	2025-09-06 03:59:55.326981	\N	\N	\N
\.


--
-- Name: cadastrocliente_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.cadastrocliente_id_seq', 3, true);


--
-- Name: cadastrofuncionario_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.cadastrofuncionario_id_seq', 3, true);


--
-- Name: cadastroos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.cadastroos_id_seq', 8, true);


--
-- Name: cadastrovendas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.cadastrovendas_id_seq', 6, true);


--
-- Name: estoque_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.estoque_id_seq', 8, true);


--
-- Name: filiais_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.filiais_id_seq', 2, true);


--
-- Name: itensos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.itensos_id_seq', 11, true);


--
-- Name: itensvendas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.itensvendas_id_seq', 61, true);


--
-- Name: logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.logs_id_seq', 40, true);


--
-- Name: unidades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.unidades_id_seq', 4, true);


--
-- Name: cadastrocliente cadastrocliente_cpfcnpj_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrocliente
    ADD CONSTRAINT cadastrocliente_cpfcnpj_key UNIQUE (cpfcnpj);


--
-- Name: cadastrocliente cadastrocliente_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrocliente
    ADD CONSTRAINT cadastrocliente_pkey PRIMARY KEY (id);


--
-- Name: cadastrofuncionario cadastrofuncionario_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrofuncionario
    ADD CONSTRAINT cadastrofuncionario_pkey PRIMARY KEY (id);


--
-- Name: cadastroos cadastroos_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastroos
    ADD CONSTRAINT cadastroos_pkey PRIMARY KEY (id);


--
-- Name: cadastrovendas cadastrovendas_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrovendas
    ADD CONSTRAINT cadastrovendas_pkey PRIMARY KEY (id);


--
-- Name: estoque estoque_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.estoque
    ADD CONSTRAINT estoque_pkey PRIMARY KEY (id);


--
-- Name: filiais filiais_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.filiais
    ADD CONSTRAINT filiais_pkey PRIMARY KEY (id);


--
-- Name: itensos itensos_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.itensos
    ADD CONSTRAINT itensos_pkey PRIMARY KEY (id);


--
-- Name: itensvendas itensvendas_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.itensvendas
    ADD CONSTRAINT itensvendas_pkey PRIMARY KEY (id);


--
-- Name: logs logs_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.logs
    ADD CONSTRAINT logs_pkey PRIMARY KEY (id);


--
-- Name: unidades unidades_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.unidades
    ADD CONSTRAINT unidades_pkey PRIMARY KEY (id);


--
-- Name: cadastrofuncionario cadastrofuncionario_id_filial_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrofuncionario
    ADD CONSTRAINT cadastrofuncionario_id_filial_fkey FOREIGN KEY (id_filial) REFERENCES public.filiais(id);


--
-- Name: cadastrofuncionario cadastrofuncionario_id_unidade_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrofuncionario
    ADD CONSTRAINT cadastrofuncionario_id_unidade_fkey FOREIGN KEY (id_unidade) REFERENCES public.unidades(id);


--
-- Name: cadastroos cadastroos_cpfcnpj_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastroos
    ADD CONSTRAINT cadastroos_cpfcnpj_fkey FOREIGN KEY (cpfcnpj) REFERENCES public.cadastrocliente(cpfcnpj);


--
-- Name: cadastroos cadastroos_id_filial_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastroos
    ADD CONSTRAINT cadastroos_id_filial_fkey FOREIGN KEY (id_filial) REFERENCES public.filiais(id);


--
-- Name: cadastroos cadastroos_id_unidade_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastroos
    ADD CONSTRAINT cadastroos_id_unidade_fkey FOREIGN KEY (id_unidade) REFERENCES public.unidades(id);


--
-- Name: cadastroos cadastroos_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastroos
    ADD CONSTRAINT cadastroos_usuario_fkey FOREIGN KEY (usuario) REFERENCES public.cadastrofuncionario(id);


--
-- Name: cadastrovendas cadastrovendas_cpfcnpj_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrovendas
    ADD CONSTRAINT cadastrovendas_cpfcnpj_fkey FOREIGN KEY (cpfcnpj) REFERENCES public.cadastrocliente(cpfcnpj);


--
-- Name: cadastrovendas cadastrovendas_id_filial_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrovendas
    ADD CONSTRAINT cadastrovendas_id_filial_fkey FOREIGN KEY (id_filial) REFERENCES public.filiais(id);


--
-- Name: cadastrovendas cadastrovendas_id_unidade_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrovendas
    ADD CONSTRAINT cadastrovendas_id_unidade_fkey FOREIGN KEY (id_unidade) REFERENCES public.unidades(id);


--
-- Name: cadastrovendas cadastrovendas_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cadastrovendas
    ADD CONSTRAINT cadastrovendas_usuario_fkey FOREIGN KEY (usuario) REFERENCES public.cadastrofuncionario(id);


--
-- Name: estoque estoque_id_filial_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.estoque
    ADD CONSTRAINT estoque_id_filial_fkey FOREIGN KEY (id_filial) REFERENCES public.filiais(id);


--
-- Name: estoque estoque_id_unidade_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.estoque
    ADD CONSTRAINT estoque_id_unidade_fkey FOREIGN KEY (id_unidade) REFERENCES public.unidades(id);


--
-- Name: estoque estoque_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.estoque
    ADD CONSTRAINT estoque_usuario_fkey FOREIGN KEY (usuario) REFERENCES public.cadastrofuncionario(id);


--
-- Name: itensos itensos_id_estoque_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.itensos
    ADD CONSTRAINT itensos_id_estoque_fkey FOREIGN KEY (id_estoque) REFERENCES public.estoque(id);


--
-- Name: itensos itensos_id_os_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.itensos
    ADD CONSTRAINT itensos_id_os_fkey FOREIGN KEY (id_os) REFERENCES public.cadastroos(id) ON DELETE CASCADE;


--
-- Name: itensvendas itensvendas_id_venda_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.itensvendas
    ADD CONSTRAINT itensvendas_id_venda_fkey FOREIGN KEY (id_venda) REFERENCES public.cadastrovendas(id) ON DELETE CASCADE;


--
-- Name: logs logs_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.logs
    ADD CONSTRAINT logs_usuario_fkey FOREIGN KEY (usuario) REFERENCES public.cadastrofuncionario(id);


--
-- Name: unidades unidades_id_filial_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.unidades
    ADD CONSTRAINT unidades_id_filial_fkey FOREIGN KEY (id_filial) REFERENCES public.filiais(id);


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

