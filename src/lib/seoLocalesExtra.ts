import type { WorkflowLocaleCopy } from "@/lib/seoLocales"

export type ExtraSeoLocale = "fr" | "pt" | "it"

export const EXTRA_WORKFLOW_TRANSLATIONS: Record<string, Record<ExtraSeoLocale, WorkflowLocaleCopy>> = {
  "etsy-3d-print-profit-calculator": {
    fr: {
      shortLabel: "Calculateur de frais et marge Etsy 3D",
      metaTitle: "Calculateur de prix, frais Etsy et marge nette impression 3D (€)",
      metaDescription: "Calculez votre vrai bénéfice net sur Etsy après commission de 6,5 %, frais de paiement, purge AMS, électricité, amortissement et rebuts.",
      badge: "Marge vendeur Etsy",
      h1: "Calculateur de coûts, frais Etsy et marge nette impression 3D",
      subtitle: "La règle « poids × 3 » détruit vos marges sur Etsy une fois déduits les frais de transaction, l'emballage, la purge AMS et les réimpressions. Vérifiez votre bénéfice réel par fiche produit.",
      ctaLabel: "Calculer ma marge avec frais Etsy (€)",
      highlights: [
        "Champ commission marketplace (~9,5 % Etsy) et taxes préactivé avec calcul inversé",
        "Extraction automatique du poids, du temps et de la purge AMS depuis .3MF / .GCODE",
        "3 modes de prix : Marge %, Prix manuel ou Bénéfice net cible",
        "Calcul par lots pour fermes d'impression 3D multi-machines"
      ],
      sections: [
        { heading: "Pourquoi « poids du filament × 3 » fait perdre de l'argent sur Etsy", body: "Entre 6,5 % de commission, ~3 % de frais bancaires, l'emballage et 10 minutes de post-traitement, une estimation rapide masque la réalité. Le calcul complet protège chaque vente." },
        { heading: "Tester vos promotions et remises avant de publier", body: "Simulez une remise de 10 % à 20 % ou un prix psychologique et visualisez immédiatement votre bénéfice net restant." }
      ],
      faqs: [
        { q: "Quel pourcentage de frais indiquer pour Etsy ?", a: "La plupart des vendeurs saisissent 9,5 % à 10 % (6,5 % de frais de transaction + ~3 % de traitement des paiements)." },
        { q: "Puis-je déduire le filament de mes bobines ?", a: "Oui — enregistrez la commande et déduisez automatiquement les grammes de votre stock en un clic." },
        { q: "Mes fichiers .3MF sont-ils envoyés sur un serveur ?", a: "Non, toute l'analyse s'effectue à 100 % localement dans votre navigateur." }
      ]
    },
    pt: {
      shortLabel: "Calculadora de Taxas Marketplace e Lucro 3D",
      metaTitle: "Calculadora de Lucro 3D para Etsy, Shopee e Mercado Livre (R$)",
      metaDescription: "Calcule seu lucro líquido real vendendo peças 3D no Etsy, Mercado Livre ou Shopee descontando comissões, purga AMS, energia, depreciação e falhas.",
      badge: "Margem para E-commerce 3D",
      h1: "Calculadora de Taxas de Marketplace e Lucro Líquido na Impressão 3D",
      subtitle: "Multiplicar o peso do filamento por 3 costuma dar prejuízo após comissões de marketplace, embalagem, purga multicolorida AMS e peças perdidas. Veja seu lucro real por venda.",
      ctaLabel: "Calcular lucro com taxa de marketplace (R$)",
      highlights: [
        "Campo de taxa de marketplace (Etsy, Shopee, Mercado Livre) e impostos já ativado",
        "Lê peso, tempo e desperdício AMS automaticamente de arquivos .3MF e .GCODE",
        "3 modos: Margem %, Preço final manual ou Lucro líquido desejado",
        "Cálculo de lotes para print farms com várias impressoras"
      ],
      sections: [
        { heading: "Por que a regra «peso × 3» falha nos marketplaces", body: "Comissões de 10% a 18%, embalagem, tempo de retirada de suportes e risco de falha consomem grande parte da receita se ficarem fora da conta." },
        { heading: "Simule cupons e promoções sem tomar prejuízo", body: "Teste descontos percentuais ou fixos antes de criar o anúncio e confira sua margem líquida na hora." }
      ],
      faqs: [
        { q: "Qual taxa devo colocar para Etsy, Shopee ou Mercado Livre?", a: "Para Etsy use ~9,5%–10%; para Shopee ou Mercado Livre, insira a comissão exata da sua categoria (geralmente 14%–20%)." },
        { q: "Consigo controlar o estoque dos meus carretéis?", a: "Sim, salve o pedido e dê baixa nos gramas do filamento com 1 clique." },
        { q: "Meus arquivos 3D são enviados para a nuvem?", a: "Não, o processamento de .STL, .3MF e .GCODE acontece 100% localmente no navegador." }
      ]
    },
    it: {
      shortLabel: "Calcolatore Commissioni Etsy e Margine 3D",
      metaTitle: "Calcolatore Prezzi, Commissioni Etsy e Profitto Stampa 3D (€)",
      metaDescription: "Calcola il guadagno netto reale vendendo stampe 3D su Etsy dopo commissioni, spurgo AMS, elettricità, ammortamento e scarti.",
      badge: "Margine Venditori Etsy",
      h1: "Calcolatore Costi, Commissioni Etsy e Margine Stampa 3D",
      subtitle: "La formula «peso × 3» spesso azzera il profitto dopo le commissioni marketplace, l'imballaggio, gli scarti AMS e le ristampe. Verifica il margine netto reale di ogni articolo.",
      ctaLabel: "Calcola margine con commissioni Etsy (€)",
      highlights: [
        "Campo commissione marketplace (~9,5% Etsy) e IVA preattivato",
        "Estrae automaticamente peso, durata e spurgo AMS da file .3MF e .GCODE",
        "3 modalità: Ricarico %, Prezzo manuale o Profitto target",
        "Calcolo lotti per print farm con più stampanti in parallelo"
      ],
      sections: [
        { heading: "Perché «peso filamento × 3» non basta su Etsy", body: "Commissioni di vendita, costi di pagamento, imballaggio e pulizia dei supporti incidono pesantemente sul netto: il calcolo completo protegge ogni ordine." },
        { heading: "Simula sconti e offerte promozionali", body: "Verifica in anticipo quanto resta in tasca applicando uno sconto del 10%–20%." }
      ],
      faqs: [
        { q: "Quale commissione impostare per Etsy?", a: "In genere 9,5%–10% (6,5% commissione transazione + ~3% gestione pagamento)." },
        { q: "Posso scalare il filamento dalle bobine?", a: "Sì, salva l'ordine e scala i grammi dalle bobine in 1 clic." },
        { q: "I miei file .3MF restano privati?", a: "Sì, l'analisi avviene al 100% localmente nel browser." }
      ]
    }
  },
  "bambu-ams-purge-waste-calculator": {
    fr: {
      shortLabel: "Calculateur de purge Bambu Lab AMS",
      metaTitle: "Calculateur de déchets de purge Bambu Lab AMS et impression multicolore (.3MF)",
      metaDescription: "Extrayez automatiquement le poids et le coût de purge AMS (flush & prime tower) depuis vos fichiers Bambu Studio et OrcaSlicer .3MF / .GCODE.",
      badge: "Multicolore AMS / MMU",
      h1: "Calculateur de coûts de purge Bambu Lab AMS et impression multicolore",
      subtitle: "Sur une figurine multicolore imprimée à l'unité, la purge AMS peut consommer plus de filament que la pièce elle-même. Déposez votre .3MF ou .GCODE pour séparer automatiquement pièce et déchets.",
      ctaLabel: "Ouvrir le calculateur de purge AMS",
      highlights: [
        "Lit automatiquement les grammes de flush/purge depuis Bambu Studio et OrcaSlicer",
        "Montre l'économie d'un plateau complet (8–12 pièces) par rapport à 1 unité",
        "Support multi-bobines pour combiner plusieurs couleurs et prix au kg",
        "100 % local dans le navigateur sans envoi de fichiers"
      ],
      sections: [
        { heading: "Pourquoi le multicolore à l'unité coûte si cher", body: "Chaque changement de couleur purge la même quantité de plastique pour 1 pièce ou pour 10 pièces sur le plateau. Chiffrer la purge séparément sécurise vos devis." },
        { heading: "Import direct depuis .gcode.3mf et .gcode", body: "Exportez votre plateau slicé depuis Bambu Studio ou OrcaSlicer et glissez-le ici : tous les champs se remplissent instantanément." }
      ],
      faqs: [
        { q: "Quels fichiers contiennent le poids de purge AMS ?", a: "Les fichiers slicés .gcode.3mf et .gcode exportés par Bambu Studio ou OrcaSlicer." },
        { q: "Comment réduire le coût de purge par pièce ?", a: "Remplissez le plateau avec plusieurs exemplaires afin de diviser le déchet de purge sur tout le lot." },
        { q: "Est-ce compatible avec Creality CFS et Prusa MMU ?", a: "Oui, compatible avec tout G-code incluant les métadonnées de purge ou en saisie manuelle." }
      ]
    },
    pt: {
      shortLabel: "Calculadora de Purga Bambu Lab AMS",
      metaTitle: "Calculadora de Desperdício Bambu Lab AMS e Impressão Multicolorida (.3MF)",
      metaDescription: "Leia automaticamente os gramas de purga AMS (cocô de impressora e torre de limpeza) de arquivos Bambu Studio e OrcaSlicer .3MF / .GCODE.",
      badge: "Multicolorido AMS / MMU",
      h1: "Calculadora de Custo de Purga Bambu Lab AMS e Multicolorido",
      subtitle: "Em uma única peça colorida, o desperdício do AMS pode consumir mais filamento que o próprio modelo. Arraste seu .3MF ou .GCODE para separar peso da peça e purga na hora.",
      ctaLabel: "Abrir calculadora de purga AMS",
      highlights: [
        "Extrai gramas de flush/purge automaticamente do Bambu Studio e OrcaSlicer",
        "Mostra a economia ao imprimir mesa cheia (8–12 peças) em vez de 1 unidade",
        "Suporta vários carretéis com cores e preços diferentes no mesmo pedido",
        "100% local no navegador — seus modelos não saem do PC"
      ],
      sections: [
        { heading: "Por que peças coloridas avulsas podem dar prejuízo", body: "A troca de cor gasta a mesma quantidade de purga para 1 boneco ou para 10 na mesa. Separar esse custo evita erro no orçamento." },
        { heading: "Importação instantânea de .gcode.3mf", body: "Exporte a mesa fatiada no Bambu Studio ou OrcaSlicer e solte o arquivo no navegador." }
      ],
      faqs: [
        { q: "Qual arquivo traz os gramas de purga AMS?", a: "Arquivos fatiados .gcode.3mf ou .gcode exportados pelo Bambu Studio ou OrcaSlicer." },
        { q: "Como reduzir o custo da purga por peça?", a: "Preencha a mesa com várias cópias da peça para diluir o desperdício fixo das trocas de cor." },
        { q: "Funciona com Creality CFS e Prusa MMU?", a: "Sim, suporta metadados de purga ou entrada manual de gramas." }
      ]
    },
    it: {
      shortLabel: "Calcolatore Spurgo Bambu Lab AMS",
      metaTitle: "Calcolatore Scarti Spurgo Bambu Lab AMS e Stampa Multicolore (.3MF)",
      metaDescription: "Leggi automaticamente i grammi di spurgo AMS (flush e prime tower) dai file Bambu Studio e OrcaSlicer .3MF / .GCODE.",
      badge: "Multicolore AMS / MMU",
      h1: "Calcolatore Costo Spurgo Bambu Lab AMS e Stampa Multicolore",
      subtitle: "Su una singola stampa multicolore lo spurgo AMS può superare il peso del modello stesso. Trascina il tuo .3MF o .GCODE per separare automaticamente pezzo e scarti.",
      ctaLabel: "Apri calcolatore spurgo AMS",
      highlights: [
        "Estrae i grammi di flush/purge da Bambu Studio e OrcaSlicer",
        "Mostra il risparmio stampando un piatto pieno (8–12 pezzi) rispetto a 1 pezzo",
        "Supporto multi-bobina con colori e prezzi al kg diversi",
        "100% locale nel browser senza caricare file sul server"
      ],
      sections: [
        { heading: "Perché il multicolore singolo erode il margine", body: "Il cambio colore spreca la stessa quantità di plastica sia per 1 pezzo che per 10 sul piatto: conteggiarlo protegge il tuo profitto." },
        { heading: "Importazione rapida da .gcode.3mf", body: "Esporta il piatto da Bambu Studio o OrcaSlicer e trascinalo nel browser." }
      ],
      faqs: [
        { q: "Quali file includono i dati di spurgo AMS?", a: "I file slicati .gcode.3mf e .gcode esportati da Bambu Studio o OrcaSlicer." },
        { q: "Come abbassare il costo dello spurgo per pezzo?", a: "Riempi il piatto con più copie dello stesso modello per dividere lo scarto fisso su tutto il lotto." },
        { q: "Funziona anche con Creality CFS e Prusa MMU?", a: "Sì, supporta i metadati di spurgo o l'inserimento manuale." }
      ]
    }
  },
  "3d-print-pricing-calculator": {
    fr: {
      shortLabel: "Formule de tarification impression 3D",
      metaTitle: "Calculateur de Prix d'Impression 3D — Formule Complète & Marge",
      metaDescription: "Calculez combien facturer une impression 3D avec la formule pro : filament, électricité, amortissement, main-d'œuvre, rebuts et marge.",
      badge: "Formule de Tarification Pro",
      h1: "Calculateur et Formule de Prix pour l'Impression 3D",
      subtitle: "Arrêtez de deviner vos prix. Calculez votre coût de revient exact (matériau + énergie + usure machine + main-d'œuvre + risque d'échec) puis fixez votre marge sereinement.",
      ctaLabel: "Ouvrir le calculateur de prix 3D",
      highlights: [
        "Formule complète : Matériau + Électricité + Amortissement + Main-d'œuvre + Quincaillerie + Rebuts",
        "Lecture directe des fichiers .STL, .3MF et .GCODE dans le navigateur",
        "Commande minimale, arrondi automatique et tarif d'urgence (×1,25 à ×2)",
        "Export devis client en texte, carte PNG ou PDF A4 en 1 clic"
      ],
      sections: [
        { heading: "La formule fiable pour facturer l'impression 3D", body: "Un prix rentable additionne le coût réel du plastique, le tarif horaire de la machine (courant + amortissement), le temps humain et un tampon de 5–10 % pour les ratés." },
        { heading: "Devis clair sans révéler vos coûts internes", body: "Envoyez au client un total propre et professionnel tout en gardant votre marge et vos coûts privés." }
      ],
      faqs: [
        { q: "Quelle marge appliquer en impression 3D ?", a: "La plupart des ateliers visent 100 % à 200 % de majoration sur le coût complet (soit 50 % à 67 % de marge brute) selon la complexité." },
        { q: "Dois-je facturer l'amortissement de l'imprimante ?", a: "Oui : divisez le prix de l'imprimante par 2 500–4 000 h pour couvrir buses, plateaux, courroies et renouvellement." },
        { q: "Le calculateur est-il gratuit ?", a: "Oui, 100 % gratuit directement dans le navigateur sans inscription obligatoire." }
      ]
    },
    pt: {
      shortLabel: "Fórmula de Precificação de Impressão 3D",
      metaTitle: "Calculadora de Preço de Impressão 3D — Quanto Cobrar por Peça",
      metaDescription: "Descubra quanto cobrar pela impressão 3D usando a fórmula completa: filamento, energia, depreciação da impressora, mão de obra, falhas e margem.",
      badge: "Fórmula Profissional de Preço",
      h1: "Calculadora e Fórmula de Precificação para Impressão 3D",
      subtitle: "Pare de chutar valores. Calcule o custo real completo (material + energia + depreciação + mão de obra + margem de falha) e defina seu preço com segurança.",
      ctaLabel: "Abrir calculadora de preço 3D",
      highlights: [
        "Fórmula completa: Material + Energia + Depreciação + Mão de obra + Ferragens + Risco de falha",
        "Leitura local de arquivos .STL, .3MF e .GCODE direto no navegador",
        "Pedido mínimo, arredondamento e taxa de urgência (×1,25 a ×2)",
        "Envie orçamento limpo em texto, cartão PNG ou PDF A4 em 1 clique"
      ],
      sections: [
        { heading: "A fórmula certa para precificar impressão 3D", body: "Um orçamento saudável soma filamento/resina, hora-máquina (energia + desgaste), tempo manual de acabamento e 5–10% de reserva para falhas." },
        { heading: "Orçamento profissional sem expor seu lucro", body: "Compartilhe uma proposta clara pelo WhatsApp mantendo custos internos e margem ocultos." }
      ],
      faqs: [
        { q: "Qual margem de lucro usar na impressão 3D?", a: "A maioria dos estúdios trabalha com 100% a 200% de markup sobre o custo real completo, ajustando conforme urgência e acabamento." },
        { q: "Preciso incluir depreciação da impressora?", a: "Sim: dividir o valor da máquina por 2.500–4.000 h paga bicos, correias, manutenção e a próxima impressora." },
        { q: "Precisa pagar ou instalar programa?", a: "Não, funciona gratuitamente direto no navegador ou no app Android." }
      ]
    },
    it: {
      shortLabel: "Formula Prezzi Stampa 3D",
      metaTitle: "Calcolatore Prezzi Stampa 3D — Formula Completa e Preventivi",
      metaDescription: "Scopri quanto far pagare una stampa 3D con la formula completa: filamento, energia, ammortamento, manodopera, scarti e ricarico.",
      badge: "Formula Prezzi Professionale",
      h1: "Calcolatore e Formula di Prezzo per la Stampa 3D",
      subtitle: "Smetti di stimare a occhio. Calcola il costo reale completo (materiale + elettricità + usura stampante + lavoro + rischio scarto) e imposta il tuo margine.",
      ctaLabel: "Apri calcolatore prezzi 3D",
      highlights: [
        "Formula completa: Materiale + Energia + Ammortamento + Manodopera + Ferramenta + Scarto",
        "Lettura locale di file .STL, .3MF e .GCODE nel browser",
        "Ordine minimo, arrotondamento e tariffa urgenza (×1,25–×2)",
        "Esportazione preventivo in testo, scheda PNG o PDF A4 in 1 clic"
      ],
      sections: [
        { heading: "La formula corretta per preventivare stampe 3D", body: "Un preventivo sostenibile include materiale, costo orario della stampante, tempo di post-produzione e un margine del 5–10% per ristampe." },
        { heading: "Preventivi puliti per il cliente", body: "Invia al cliente una scheda chiara senza mostrare il tuo costo interno o il margine." }
      ],
      faqs: [
        { q: "Che ricarico applicare nella stampa 3D?", a: "Molti laboratori applicano dal 100% al 200% sul costo reale completo in base alla complessità del pezzo." },
        { q: "Conviene includere l'ammortamento?", a: "Sì: dividere il prezzo della stampante per 2.500–4.000 ore copre ugelli, piani, cinghie e sostituzione." },
        { q: "È gratuito?", a: "Sì, gratuito e immediato nel browser senza registrazione obbligatoria." }
      ]
    }
  },
  "3mf-print-cost-calculator": {
    fr: {
      shortLabel: "Calculateur de coût fichier .3MF",
      metaTitle: "Calculateur de Coût 3D par Fichier .3MF (Bambu Studio, OrcaSlicer, PrusaSlicer)",
      metaDescription: "Glissez un fichier .3MF slicé pour extraire automatiquement poids, durée d'impression, purge AMS et aperçu 3D localement dans votre navigateur.",
      badge: "Analyseur .3MF Local",
      h1: "Calculateur de Coût d'Impression 3D depuis un Fichier .3MF",
      subtitle: "Déposez votre fichier .gcode.3mf ou .3mf issu de Bambu Studio, OrcaSlicer ou PrusaSlicer : poids du filament, déchets AMS, temps et vignette sont lus instantanément sans upload serveur.",
      ctaLabel: "Importer un fichier .3MF maintenant",
      highlights: [
        "Compatible Bambu Studio, OrcaSlicer, PrusaSlicer et Cura .3MF",
        "Extrait automatiquement poids, durée, purge AMS et miniature du plateau",
        "Traitement 100 % local dans le navigateur (NDA & confidentialité garantis)",
        "Génère instantanément un devis PNG, PDF ou lien client"
      ],
      sections: [
        { heading: "Pourquoi le format .3MF est idéal pour chiffrer rapidement", body: "Un .3MF slicé embarque le poids exact, les grammes de purge multicolore, le temps réel et la miniature du modèle — plus besoin de recopier les chiffres à la main." },
        { heading: "Confidentialité totale pour les fichiers clients", body: "Votre navigateur décompresse le .3MF localement en mémoire : aucun fichier n'est envoyé vers un serveur externe." }
      ],
      faqs: [
        { q: "Quelle différence entre .3mf brut et .gcode.3mf ?", a: "Le .gcode.3mf (exporté après découpage dans Bambu Studio / OrcaSlicer) contient le temps et le poids exacts ; un .3mf brut est estimé à partir de sa géométrie." },
        { q: "Quelle est la taille maximale acceptée ?", a: "Jusqu'à 50 Mo directement dans votre navigateur." },
        { q: "La miniature est-elle ajoutée au devis PDF/PNG ?", a: "Oui, la vignette intégrée au .3MF s'affiche automatiquement sur votre carte de devis." }
      ]
    },
    pt: {
      shortLabel: "Calculadora de Custo de Arquivo .3MF",
      metaTitle: "Calculadora de Custo 3D por Arquivo .3MF (Bambu Studio e OrcaSlicer)",
      metaDescription: "Arraste um arquivo .3MF fatiado para ler automaticamente peso, tempo, purga AMS e miniatura 100% localmente no navegador.",
      badge: "Leitor .3MF Local",
      h1: "Calculadora de Custo de Impressão 3D por Arquivo .3MF",
      subtitle: "Solte seu .gcode.3mf ou .3mf do Bambu Studio, OrcaSlicer ou PrusaSlicer e obtenha peso, purga AMS, tempo de impressão e prévia sem enviar nada para servidores.",
      ctaLabel: "Carregar arquivo .3MF agora",
      highlights: [
        "Compatível com Bambu Studio, OrcaSlicer, PrusaSlicer e Cura .3MF",
        "Lê automaticamente peso, tempo, purga AMS e imagem da mesa",
        "Processamento 100% local no navegador para total privacidade",
        "Gera orçamento PNG, PDF ou link para cliente em segundos"
      ],
      sections: [
        { heading: "Orçamentos em segundos usando .3MF", body: "O arquivo .3MF fatiado já guarda peso exato, purga multicolorida, duração e miniatura — eliminando erros de digitação." },
        { heading: "Segurança para arquivos sob NDA", body: "Toda leitura acontece na memória do seu navegador, sem upload para a nuvem." }
      ],
      faqs: [
        { q: "Qual a diferença entre .3mf comum e .gcode.3mf?", a: "O .gcode.3mf fatiado traz tempo e gramas exatos do fatiador; um .3mf apenas de malha usa estimativa geométrica." },
        { q: "Qual o tamanho máximo do arquivo?", a: "Até 50 MB processados localmente." },
        { q: "A foto do modelo entra no orçamento PDF/PNG?", a: "Sim, a miniatura embutida no .3MF aparece automaticamente no cartão de orçamento." }
      ]
    },
    it: {
      shortLabel: "Calcolatore Costo File .3MF",
      metaTitle: "Calcolatore Costi Stampa 3D da File .3MF (Bambu Studio e OrcaSlicer)",
      metaDescription: "Trascina un file .3MF slicato per estrarre automaticamente peso, tempo, spurgo AMS e anteprima localmente nel browser.",
      badge: "Parser .3MF Locale",
      h1: "Calcolatore Costi Stampa 3D da File .3MF",
      subtitle: "Carica il tuo .gcode.3mf o .3mf da Bambu Studio, OrcaSlicer o PrusaSlicer: peso, spurgo AMS, tempo di stampa e miniatura vengono letti subito senza upload.",
      ctaLabel: "Carica file .3MF ora",
      highlights: [
        "Compatibile con Bambu Studio, OrcaSlicer, PrusaSlicer e Cura .3MF",
        "Legge automaticamente grammi, durata, spurgo AMS e anteprima",
        "Elaborazione 100% locale nel browser per la massima privacy",
        "Esporta preventivi PNG, PDF o link cliente in 1 clic"
      ],
      sections: [
        { heading: "Preventivi istantanei dai file .3MF", body: "Il file .3MF slicato contiene già tutti i metadati reali dello slicer, azzerando errori di inserimento manuale." },
        { heading: "Sicuro per progetti riservati", body: "Nessun modello 3D viene caricato su server esterni." }
      ],
      faqs: [
        { q: "Differenza tra .3mf grezzo e .gcode.3mf?", a: "Il .gcode.3mf slicato include peso e durata esatti; un .3mf non slicato viene stimato dal volume." },
        { q: "Dimensione massima supportata?", a: "Fino a 50 MB direttamente nel browser." },
        { q: "L'anteprima viene inserita nel PDF/PNG?", a: "Sì, la miniatura del .3MF compare automaticamente nella scheda preventivo." }
      ]
    }
  },
  "gcode-cost-calculator": {
    fr: {
      shortLabel: "Calculateur de coût .GCODE",
      metaTitle: "Calculateur de Coût d'Impression 3D depuis .GCODE (Cura, PrusaSlicer, Orca)",
      metaDescription: "Analysez vos fichiers .GCODE localement pour calculer le coût exact du filament, de l'électricité, de l'amortissement et générer un devis.",
      badge: "Analyseur .GCODE Instantané",
      h1: "Calculateur de Coût et Devis depuis un Fichier .GCODE",
      subtitle: "Déposez votre .GCODE exporté depuis Cura, PrusaSlicer, OrcaSlicer ou Bambu Studio : le poids du filament, le temps d'impression et la vignette sont extraits automatiquement.",
      ctaLabel: "Analyser un fichier .GCODE",
      highlights: [
        "Compatible Cura, PrusaSlicer, OrcaSlicer, Bambu Studio et SuperSlicer",
        "Extraction automatique de la durée, du poids en grammes et de la purge",
        "100 % local dans le navigateur — vos G-codes restent privés",
        "Conversion immédiate en devis PNG, PDF A4 ou lien client"
      ],
      sections: [
        { heading: "Des métadonnées G-code au prix final en 5 secondes", body: "Les en-têtes G-code contiennent la durée exacte et la consommation réelle de filament : le calculateur transforme ces données en coût complet et prix de vente." },
        { heading: "Compatible avec vos bobines et tarifs", body: "Associez le G-code à vos bobines enregistrées et à votre profil d'imprimante en un clic." }
      ],
      faqs: [
        { q: "Quels slicers sont pris en charge ?", a: "Cura, PrusaSlicer, OrcaSlicer, Bambu Studio, Klipper/SuperSlicer et la plupart des G-codes standards." },
        { q: "Le G-code est-il envoyé sur Internet ?", a: "Jamais — il est lu uniquement dans la mémoire locale de votre navigateur." },
        { q: "Puis-je modifier le poids ou le temps après import ?", a: "Oui, tous les champs restent modifiables librement." }
      ]
    },
    pt: {
      shortLabel: "Calculadora de Custo .GCODE",
      metaTitle: "Calculadora de Custo de Impressão 3D por .GCODE (Cura, Prusa, Orca)",
      metaDescription: "Leia arquivos .GCODE localmente para calcular custo exato de filamento, energia elétrica, depreciação e gerar orçamento em PDF/PNG.",
      badge: "Leitor .GCODE Instantâneo",
      h1: "Calculadora de Custo e Orçamento por Arquivo .GCODE",
      subtitle: "Arraste seu .GCODE do Cura, PrusaSlicer, OrcaSlicer ou Bambu Studio: tempo de impressão, peso do filamento e miniatura são preenchidos automaticamente.",
      ctaLabel: "Analisar arquivo .GCODE",
      highlights: [
        "Compatível com Cura, PrusaSlicer, OrcaSlicer, Bambu Studio e SuperSlicer",
        "Lê duração exata, gramas de filamento e purga automaticamente",
        "100% local no navegador — sem envio para servidores",
        "Gera orçamento PNG, PDF A4 ou link para WhatsApp em 1 clique"
      ],
      sections: [
        { heading: "Do G-code ao orçamento pronto em segundos", body: "O cabeçalho do .GCODE já traz consumo real e tempo exato; a calculadora aplica energia, depreciação e margem automaticamente." },
        { heading: "Integrado às suas bobinas e impressoras", body: "Selecione o filamento e a impressora cadastrados para calcular com precisão." }
      ],
      faqs: [
        { q: "Quais fatiadores funcionam?", a: "Cura, PrusaSlicer, OrcaSlicer, Bambu Studio, SuperSlicer e perfis Klipper." },
        { q: "O arquivo G-code sai do meu computador?", a: "Não, a leitura é feita localmente na memória do navegador." },
        { q: "Posso ajustar o tempo ou peso depois?", a: "Sim, todos os campos continuam editáveis." }
      ]
    },
    it: {
      shortLabel: "Calcolatore Costo .GCODE",
      metaTitle: "Calcolatore Costi Stampa 3D da .GCODE (Cura, PrusaSlicer, OrcaSlicer)",
      metaDescription: "Analizza file .GCODE localmente per calcolare costi reali di filamento, elettricità, ammortamento e generare preventivi PDF/PNG.",
      badge: "Parser .GCODE Istantaneo",
      h1: "Calcolatore Costi e Preventivi da File .GCODE",
      subtitle: "Trascina il tuo .GCODE da Cura, PrusaSlicer, OrcaSlicer o Bambu Studio: durata, grammi di filamento e anteprima vengono letti automaticamente.",
      ctaLabel: "Analizza file .GCODE",
      highlights: [
        "Compatibile con Cura, PrusaSlicer, OrcaSlicer, Bambu Studio e SuperSlicer",
        "Estrazione automatica di tempo, peso in grammi e spurgo",
        "100% locale nel browser — i file restano sul tuo dispositivo",
        "Esporta subito preventivi PNG, PDF A4 o link cliente"
      ],
      sections: [
        { heading: "Dai metadati G-code al prezzo finale in 5 secondi", body: "I commenti del G-code contengono i dati reali dello slicer, trasformati istantaneamente in costo completo e prezzo al cliente." },
        { heading: "Collegato alle tue bobine e stampanti", body: "Abbina il file ai tuoi profili salvati per preventivi rapidi e coerenti." }
      ],
      faqs: [
        { q: "Quali slicer sono supportati?", a: "Cura, PrusaSlicer, OrcaSlicer, Bambu Studio e SuperSlicer." },
        { q: "Il file viene caricato online?", a: "No, viene letto esclusivamente nella memoria del tuo browser." },
        { q: "Posso modificare i valori dopo l'importazione?", a: "Sì, tutti i campi restano liberamente modificabili." }
      ]
    }
  },
  "stl-weight-and-cost-calculator": {
    fr: {
      shortLabel: "Estimateur de poids et coût .STL",
      metaTitle: "Calculateur de Poids, Volume et Coût .STL en Ligne (Aperçu 3D)",
      metaDescription: "Estimez instantanément le volume en cm³, le poids en grammes et le prix d'impression d'un fichier .STL avec aperçu 3D interactif.",
      badge: "Estimateur .STL & Aperçu 3D",
      h1: "Calculateur de Volume, Poids et Coût pour Fichiers .STL",
      subtitle: "Pas besoin d'ouvrir votre slicer pour donner une estimation rapide. Déposez un .STL brut : le volume, les dimensions, le poids selon le remplissage et l'aperçu 3D s'affichent immédiatement.",
      ctaLabel: "Estimer un fichier .STL maintenant",
      highlights: [
        "Calcul géométrique du volume (cm³) et des dimensions (mm) directement dans le navigateur",
        "Curseur de remplissage STL (10 % à 100 %) pour ajuster le poids estimé",
        "Visionneuse 3D WebGL interactive synchronisée avec la couleur de votre bobine",
        "Fonctionne en FDM (filament) et en SLA (résine avec temps estimé sur l'axe Z)"
      ],
      sections: [
        { heading: "Chiffrer un client sur le champ sans lancer le slicer", body: "Lorsqu'un client vous envoie un .STL par message, glissez-le dans le navigateur pour obtenir un prix fiable en moins de 10 secondes." },
        { heading: "Capture 3D automatique pour vos devis", body: "La visionneuse WebGL génère une capture propre du modèle intégrée directement à votre carte PNG et PDF." }
      ],
      faqs: [
        { q: "L'estimation .STL est-elle précise ?", a: "Très fiable pour un devis rapide (±10–15 %). Pour le gramme près avec supports, importez ensuite le .3MF ou .GCODE slicé." },
        { q: "Les fichiers .STL binaires et ASCII sont-ils supportés ?", a: "Oui, les deux formats sont lus localement jusqu'à 50 Mo." },
        { q: "Puis-je l'utiliser pour la résine SLA ?", a: "Oui : basculez sur SLA pour calculer le volume de résine et le temps basé sur la hauteur Z." }
      ]
    },
    pt: {
      shortLabel: "Estimador de Peso e Custo .STL",
      metaTitle: "Calculadora de Volume, Peso e Preço de Arquivo .STL Online (3D)",
      metaDescription: "Calcule instantaneamente volume em cm³, peso em gramas e orçamento de qualquer arquivo .STL com visualizador 3D no navegador.",
      badge: "Estimador .STL e Visualizador 3D",
      h1: "Calculadora de Volume, Peso e Custo de Arquivos .STL",
      subtitle: "Orce sem nem abrir o fatiador. Arraste um .STL bruto para ver dimensões, volume, peso conforme o preenchimento (infill) e visualização 3D interativa.",
      ctaLabel: "Calcular arquivo .STL agora",
      highlights: [
        "Cálculo geométrico de volume (cm³) e medidas (mm) direto no navegador",
        "Controle de preenchimento (infill 10% a 100%) para estimar peso real",
        "Visualizador 3D WebGL interativo na cor exata do seu filamento",
        "Funciona para FDM (filamento) e SLA (resina com tempo pela altura Z)"
      ],
      sections: [
        { heading: "Responda clientes no WhatsApp em 10 segundos", body: "Quando o cliente envia um .STL, arraste o arquivo para o navegador e gere uma estimativa rápida e profissional." },
        { heading: "Foto 3D automática no orçamento", body: "O visualizador gera uma imagem limpa da peça para o cartão PNG e PDF do cliente." }
      ],
      faqs: [
        { q: "A estimativa a partir do .STL é precisa?", a: "Ótima para orçamentos rápidos (±10–15%). Para exatidão com suportes, importe o .3MF ou .GCODE fatiado." },
        { q: "Suporta .STL binário e ASCII?", a: "Sim, ambos os formatos são lidos localmente até 50 MB." },
        { q: "Funciona para impressão em resina SLA?", a: "Sim, alterne para SLA para estimar volume de resina e tempo pela altura Z." }
      ]
    },
    it: {
      shortLabel: "Calcolatore Peso e Costo .STL",
      metaTitle: "Calcolatore Volume, Peso e Costo File .STL Online (Anteprima 3D)",
      metaDescription: "Stima istantaneamente volume in cm³, peso in grammi e preventivo di qualsiasi file .STL con visualizzatore 3D nel browser.",
      badge: "Stimatore .STL e Anteprima 3D",
      h1: "Calcolatore di Volume, Peso e Costo per File .STL",
      subtitle: "Preventiva senza aprire lo slicer. Trascina un .STL grezzo per ottenere dimensioni, volume, peso in base al riempimento e anteprima 3D interattiva.",
      ctaLabel: "Stima un file .STL ora",
      highlights: [
        "Calcolo geometrico di volume (cm³) e dimensioni (mm) direttamente nel browser",
        "Cursore riempimento STL (10%–100%) per regolare il peso stimato",
        "Visualizzatore 3D WebGL interattivo nel colore della tua bobina",
        "Supporta sia FDM (filamento) sia SLA (resina con stima tempo su asse Z)"
      ],
      sections: [
        { heading: "Preventivi rapidi senza avviare lo slicer", body: "Quando un cliente ti invia un .STL, trascinalo nel browser e prepara un'offerta professionale in pochi secondi." },
        { heading: "Anteprima 3D automatica nei preventivi", body: "Lo screenshot WebGL viene inserito automaticamente nelle schede PNG e PDF." }
      ],
      faqs: [
        { q: "Quanto è precisa la stima da .STL?", a: "Ideale per preventivi veloci (±10–15%). Per il peso esatto con supporti importa poi il .3MF o .GCODE." },
        { q: "Supporta .STL binari e ASCII?", a: "Sì, entrambi i formati fino a 50 MB localmente." },
        { q: "Funziona anche per resina SLA?", a: "Sì, passa alla modalità SLA per stimare volume resina e durata dall'altezza Z." }
      ]
    }
  },
  "resin-3d-print-cost-calculator": {
    fr: {
      shortLabel: "Calculateur d'impression résine SLA / MSLA",
      metaTitle: "Calculateur de Coût d'Impression 3D Résine SLA / MSLA (ml, IPA & Écran LCD)",
      metaDescription: "Calculez le vrai coût de vos tirages résine SLA/MSLA : prix au litre, pertes supports, alcool IPA, usure écran LCD/FEP, lavage UV et marge.",
      badge: "Mode Résine SLA / MSLA",
      h1: "Calculateur de Coût et Devis pour Impression 3D Résine (SLA / MSLA)",
      subtitle: "Chiffrez figurines, bijoux et prototypes en résine avec précision : prix au litre/kg, consommation électrique, usure d'écran LCD/FEP, nettoyage IPA et temps de post-polymérisation.",
      ctaLabel: "Ouvrir le calculateur résine SLA",
      highlights: [
        "Mode SLA préactivé avec profil imprimante MSLA (Elegoo, Anycubic, Phrozen)",
        "Prise en compte des consommables (IPA, gants, FEP) et du temps de lavage/UV",
        "Estimation du temps SLA par hauteur Z directement depuis un .STL",
        "Export de devis PNG/PDF propres pour clients figurines et B2B"
      ],
      sections: [
        { heading: "Les coûts cachés de la résine SLA", body: "Au-delà de la résine dans le bac, l'alcool IPA, le film FEP, l'écran LCD (~2 000 h) et le temps de nettoyage représentent souvent 30 à 40 % du coût réel." },
        { heading: "Idéal pour figurines, dentaire et prototypage", body: "Facturez vos lots ou pièces uniques avec une marge claire et des cartes de devis professionnelles." }
      ],
      faqs: [
        { q: "Comment inclure l'IPA, les gants et le film FEP ?", a: "Ajoutez un forfait par commande dans le champ Quincaillerie/Consommables et votre temps de lavage/UV dans Main-d'œuvre." },
        { q: "Quelle durée de vie mettre pour une imprimante MSLA ?", a: "Généralement 2 000 heures pour refléter l'usure de l'écran LCD monochrome et des consommables." },
        { q: "Puis-je calculer en grammes ou millilitres ?", a: "Oui, la densité des résines standard (~1,1 g/ml) permet une saisie directe et fiable." }
      ]
    },
    pt: {
      shortLabel: "Calculadora de Impressão em Resina SLA / MSLA",
      metaTitle: "Calculadora de Custo de Impressão 3D em Resina SLA / MSLA (R$)",
      metaDescription: "Calcule o custo real de peças em resina SLA/MSLA: preço por litro, suportes, álcool IPA, desgaste da tela LCD/FEP, lavagem UV e lucro.",
      badge: "Modo Resina SLA / MSLA",
      h1: "Calculadora de Custo para Impressão 3D em Resina (SLA / MSLA)",
      subtitle: "Precifique miniaturas, action figures e protótipos em resina incluindo preço por kg/L, desgaste da tela LCD e FEP, álcool IPA, cura UV e mão de obra.",
      ctaLabel: "Abrir calculadora de resina SLA (R$)",
      highlights: [
        "Modo SLA pré-ativado com perfil MSLA (Elegoo, Anycubic, Phrozen)",
        "Inclui insumos (álcool IPA, luvas, FEP) e tempo de lavagem/cura UV",
        "Estima tempo SLA pela altura Z diretamente de arquivos .STL",
        "Gera orçamentos PNG/PDF limpos para clientes de miniaturas e colecionáveis"
      ],
      sections: [
        { heading: "Os custos ocultos da impressão em resina", body: "Além da resina consumida, álcool IPA, filme FEP, vida útil da tela LCD (~2.000 h) e tempo de retirada de suportes pesam muito na conta final." },
        { heading: "Feito para miniaturas, odontologia e protótipos", body: "Calcule lotes na mesa cheia e envie orçamentos profissionais pelo WhatsApp em segundos." }
      ],
      faqs: [
        { q: "Onde incluir álcool IPA, luvas e filme FEP?", a: "Use o campo Ferragens/Insumos para o custo por lote e Mão de obra para o tempo de lavagem e cura UV." },
        { q: "Qual vida útil usar para impressora MSLA?", a: "Em média 2.000 horas para cobrir desgaste da tela LCD mono e manutenção." },
        { q: "Funciona com arquivos .STL de miniaturas?", a: "Sim, arraste o .STL para estimar volume de resina e tempo pela altura Z." }
      ]
    },
    it: {
      shortLabel: "Calcolatore Stampa Resina SLA / MSLA",
      metaTitle: "Calcolatore Costi Stampa 3D a Resina SLA / MSLA (€)",
      metaDescription: "Calcola il costo reale delle stampe a resina SLA/MSLA: prezzo al litro, supporti, alcol IPA, usura schermo LCD/FEP, lavaggio UV e margine.",
      badge: "Modalità Resina SLA / MSLA",
      h1: "Calcolatore Costi e Preventivi per Stampa 3D a Resina (SLA / MSLA)",
      subtitle: "Preventiva miniature, gioielleria e prototipi in resina con precisione: costo al litro/kg, usura schermo LCD/FEP, lavaggio IPA, cura UV e manodopera.",
      ctaLabel: "Apri calcolatore resina SLA (€)",
      highlights: [
        "Modalità SLA preattivata con profilo MSLA (Elegoo, Anycubic, Phrozen)",
        "Include consumabili (IPA, guanti, pellicola FEP) e tempo di lavaggio/cura",
        "Stima del tempo SLA dall'altezza Z direttamente dai file .STL",
        "Esportazione preventivi PNG/PDF puliti per clienti e collezionisti"
      ],
      sections: [
        { heading: "I costi nascosti della stampa a resina", body: "Alcol IPA, pellicola FEP, schermo LCD (~2.000 h) e post-produzione incidono fino al 35% sul costo reale di stampa." },
        { heading: "Perfetto per miniature e prototipazione", body: "Preventiva pezzi singoli o piatti pieni con margine chiaro e schede professionali." }
      ],
      faqs: [
        { q: "Come aggiungere IPA, guanti e FEP?", a: "Inserisci una quota fissa nel campo Ferramenta/Consumabili e i minuti di lavaggio/UV in Manodopera." },
        { q: "Quale durata impostare per una stampante MSLA?", a: "Solitamente 2.000 ore per coprire l'usura dello schermo LCD monocromatico." },
        { q: "Funziona con i file .STL delle miniature?", a: "Sì, trascina il .STL per stimare volume e tempo dall'altezza Z." }
      ]
    }
  },
  "3d-print-quote-generator": {
    fr: {
      shortLabel: "Générateur de devis client 3D (PDF / PNG)",
      metaTitle: "Générateur de Devis d'Impression 3D Gratuit (PDF A4, PNG & Lien Client)",
      metaDescription: "Créez des devis d'impression 3D professionnels avec votre logo, aperçu 3D, export PDF A4, carte PNG et lien partageable sans révéler vos coûts.",
      badge: "Devis Client PDF / PNG / Lien",
      h1: "Générateur de Devis d'Impression 3D (PDF A4, Carte PNG & Lien)",
      subtitle: "Transformez vos calculs en offres clients irréprochables en 1 clic : ajoutez le logo de votre atelier, vos coordonnées, l'aperçu 3D du modèle et masquez vos coûts internes.",
      ctaLabel: "Créer un devis client gratuit",
      highlights: [
        "Export PDF A4 prêt à imprimer et carte PNG HD 1080px pour WhatsApp/Instagram",
        "Lien de devis public partageable — le client voit le prix, jamais votre marge",
        "Personnalisation complète avec le logo et les contacts de votre atelier",
        "Texte court copiable en 1 clic pour répondre rapidement aux messages"
      ],
      sections: [
        { heading: "Concluez plus de commandes grâce à des devis professionnels", body: "Un devis visuel avec image 3D, poids, délai et logo inspire immédiatement confiance par rapport à un simple prix envoyé par SMS." },
        { heading: "Votre marge reste 100 % confidentielle", body: "Toutes les exports clients affichent uniquement les informations utiles au client (pièce, matériaux, quantité, remise et total)." }
      ],
      faqs: [
        { q: "Le client peut-il voir mon coût de revient ou ma marge ?", a: "Non. Les exports Texte client, Carte PNG, PDF A4 et Lien client masquent totalement vos coûts internes et votre bénéfice." },
        { q: "Comment ajouter le logo de mon atelier ?", a: "Ouvrez les Paramètres en haut à droite pour charger votre logo (PNG/JPG/WebP) et renseigner vos coordonnées." },
        { q: "Faut-il un compte pour exporter un devis ?", a: "Non, tous les exports sont gratuits et accessibles immédiatement sans inscription." }
      ]
    },
    pt: {
      shortLabel: "Gerador de Orçamento 3D para Clientes (PDF / PNG)",
      metaTitle: "Gerador de Orçamento de Impressão 3D Grátis (PDF A4, PNG e Link)",
      metaDescription: "Crie orçamentos profissionais de impressão 3D com logo do estúdio, prévia 3D, PDF A4, cartão PNG para WhatsApp e link público sem expor seu lucro.",
      badge: "Orçamentos PDF / PNG / Link",
      h1: "Gerador de Orçamentos de Impressão 3D (PDF A4, Cartão PNG e Link)",
      subtitle: "Transforme seus cálculos em propostas profissionais em 1 clique: adicione logo, WhatsApp, imagem 3D da peça e oculte seus custos internos e margem.",
      ctaLabel: "Criar orçamento profissional grátis",
      highlights: [
        "Exportação em PDF A4 e cartão PNG HD pronto para colar no WhatsApp/Instagram",
        "Link público de orçamento — o cliente vê a proposta, nunca seu lucro",
        "Personalize com o nome, logo e contatos do seu estúdio",
        "Resumo em texto copiável em 1 clique para respostas rápidas"
      ],
      sections: [
        { heading: "Feche mais pedidos com propostas visuais", body: "Enviar um cartão bonito com prévia 3D, material e valor total transmite muito mais profissionalismo do que uma mensagem solta." },
        { heading: "Sua margem continua 100% protegida", body: "Todos os formatos para o cliente ocultam custo de filamento, energia, depreciação e lucro líquido." }
      ],
      faqs: [
        { q: "O cliente consegue ver meu custo ou margem?", a: "Nunca. Os modos Texto cliente, Cartão PNG, PDF A4 e Link público exibem apenas o preço final e dados da peça." },
        { q: "Como coloco o logo do meu estúdio?", a: "Abra as Configurações no canto superior direito para enviar seu logo e preencher seus contatos." },
        { q: "Precisa pagar para exportar em PDF ou PNG?", a: "Não, é gratuito e funciona sem cadastro." }
      ]
    },
    it: {
      shortLabel: "Generatore Preventivi Stampa 3D (PDF / PNG)",
      metaTitle: "Generatore di Preventivi Stampa 3D Gratuito (PDF A4, PNG e Link)",
      metaDescription: "Crea preventivi professionali di stampa 3D con il tuo logo, anteprima 3D, PDF A4, scheda PNG e link cliente senza mostrare i costi interni.",
      badge: "Preventivi PDF / PNG / Link",
      h1: "Generatore di Preventivi Stampa 3D (PDF A4, Scheda PNG e Link)",
      subtitle: "Trasforma ogni calcolo in un'offerta impeccabile in 1 clic: aggiungi logo e contatti del tuo laboratorio, anteprima 3D del pezzo e nascondi il tuo margine.",
      ctaLabel: "Crea un preventivo gratuito",
      highlights: [
        "Esportazione PDF A4 e scheda PNG HD pronta per WhatsApp e Telegram",
        "Link pubblico condivisibile — il cliente vede il prezzo, mai il tuo margine",
        "Personalizzazione con logo e recapiti del laboratorio",
        "Testo rapido copiabile in 1 clic per rispondere subito ai clienti"
      ],
      sections: [
        { heading: "Chiudi più ordini con preventivi professionali", body: "Una scheda curata con anteprima 3D, materiale e totale trasmette subito affidabilità rispetto a un semplice prezzo in chat." },
        { heading: "Costi interni sempre privati", body: "Tutti gli export cliente mostrano solo i dettagli utili all'acquirente, proteggendo costi e guadagno." }
      ],
      faqs: [
        { q: "Il cliente può vedere il mio costo o margine?", a: "No. Testo cliente, Scheda PNG, PDF A4 e Link pubblico nascondono completamente costi interni e profitto." },
        { q: "Come aggiungo il logo del mio laboratorio?", a: "Apri le Impostazioni in alto a destra per caricare il logo e inserire i tuoi contatti." },
        { q: "Serve registrarsi per esportare?", a: "No, l'esportazione è gratuita e immediata senza registrazione." }
      ]
    }
  }
}
