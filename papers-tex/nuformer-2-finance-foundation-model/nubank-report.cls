\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{nubank-report}[2026/11/09 v1.0 Nubank technical report]

\newif\ifnu@letter
\newif\ifnu@toc        \nu@toctrue
\newif\ifnu@openfonts
\newif\ifnu@showclass  \nu@showclasstrue
\def\nu@lang{en}
\def\nu@classkey{internal}

\DeclareOption{a4paper}{\nu@letterfalse}
\DeclareOption{letterpaper}{\nu@lettertrue}
\DeclareOption{toc}{\nu@toctrue}
\DeclareOption{notoc}{\nu@tocfalse}
\DeclareOption{en}{\def\nu@lang{en}}
\DeclareOption{pt}{\def\nu@lang{pt}}
\DeclareOption{es}{\def\nu@lang{es}}
\DeclareOption{public}{\def\nu@classkey{public}}
\DeclareOption{internal}{\def\nu@classkey{internal}}
\DeclareOption{confidential}{\def\nu@classkey{confidential}}
\DeclareOption{restricted}{\def\nu@classkey{restricted}}
\DeclareOption{noclassification}{\nu@showclassfalse}
\DeclareOption{openfonts}{\nu@openfontstrue}
\DeclareOption*{\PassOptionsToClass{\CurrentOption}{article}}
\ProcessOptions\relax
\LoadClass[10pt]{article}

\RequirePackage{iftex}
\ifPDFTeX
  \ClassError{nubank-report}{This class needs XeLaTeX or LuaLaTeX}
    {Run xelatex main.tex to typeset this report in Inter.}
\fi

\def\nu@pt{pt}\def\nu@es{es}
\ifx\nu@lang\nu@pt
  \def\nu@n@contents{Sumário}      \def\nu@n@abstract{Resumo}
  \def\nu@n@figure{Figura}         \def\nu@n@figures{Figuras}
  \def\nu@n@table{Tabela}          \def\nu@n@tables{Tabelas}
  \def\nu@n@refs{Referências}      \def\nu@n@appendix{Apêndice}
  \def\nu@n@section{Seção}         \def\nu@n@report{Relatório Técnico}
  \def\nu@n@equation{Equação}
  \def\nu@n@public{Público}        \def\nu@n@internal{Interno}
  \def\nu@n@confidential{Confidencial}\def\nu@n@restricted{Restrito}
  \def\nu@today{\ifcase\month\or janeiro\or fevereiro\or março\or abril\or
    maio\or junho\or julho\or agosto\or setembro\or outubro\or novembro\or
    dezembro\fi\space de \number\year}
\else\ifx\nu@lang\nu@es
  \def\nu@n@contents{Índice}       \def\nu@n@abstract{Resumen}
  \def\nu@n@figure{Figura}         \def\nu@n@figures{Figuras}
  \def\nu@n@table{Tabla}           \def\nu@n@tables{Tablas}
  \def\nu@n@refs{Referencias}      \def\nu@n@appendix{Apéndice}
  \def\nu@n@section{Sección}       \def\nu@n@report{Informe Técnico}
  \def\nu@n@equation{Ecuación}
  \def\nu@n@public{Público}        \def\nu@n@internal{Interno}
  \def\nu@n@confidential{Confidencial}\def\nu@n@restricted{Restringido}
  \def\nu@today{\ifcase\month\or enero\or febrero\or marzo\or abril\or
    mayo\or junio\or julio\or agosto\or septiembre\or octubre\or noviembre\or
    diciembre\fi\space de \number\year}
\else
  \def\nu@n@contents{차례}         \def\nu@n@abstract{초록}
  \def\nu@n@figure{그림}           \def\nu@n@figures{그림}
  \def\nu@n@table{표}              \def\nu@n@tables{표}
  \def\nu@n@refs{참고문헌}         \def\nu@n@appendix{부록}
  \def\nu@n@section{절}            \def\nu@n@report{기술 보고서}
  \def\nu@n@equation{식}
  \def\nu@n@public{Public}         \def\nu@n@internal{Internal}
  \def\nu@n@confidential{Confidential}\def\nu@n@restricted{Restricted}
  \def\nu@today{\ifcase\month\or January\or February\or March\or April\or
    May\or June\or July\or August\or September\or October\or November\or
    December\fi\space\number\year}
\fi\fi

\RequirePackage[table]{xcolor}
\definecolor{nuPurple}{HTML}{8D0DE3}      %
\definecolor{nuUV}{HTML}{1E002F}          %
\definecolor{nuSand}{HTML}{F3EFE6}        %
\definecolor{nuPurple100}{HTML}{ECDFFF}
\definecolor{nuPurple300}{HTML}{CBA5FD}
\definecolor{nuPurple700}{HTML}{6E08B3}
\definecolor{nuLightBlue}{HTML}{8DCDE2}
\definecolor{nuBlue}{HTML}{96B0FD}
\definecolor{nuTan}{HTML}{E5D8BD}
\definecolor{nuYellow}{HTML}{EEEDB3}
\definecolor{nuPink}{HTML}{DA9AC7}
\definecolor{nuGreen}{HTML}{A7D296}
\definecolor{nuRoseGold}{HTML}{E9A6A7}
\definecolor{nuTeal}{HTML}{85D1BD}
\definecolor{nuGrey100}{HTML}{F6F5F2}
\definecolor{nuGrey200}{HTML}{EAE8E2}
\definecolor{nuGrey300}{HTML}{D7D4CC}
\definecolor{nuGrey500}{HTML}{9E9B92}
\definecolor{nuGrey600}{HTML}{7C7A72}
\definecolor{nuGrey700}{HTML}{5A5852}
\definecolor{nuGrey900}{HTML}{25241F}
\definecolor{nuGrey1000}{HTML}{0E0D0B}
\definecolor{nuSuccess}{HTML}{3E7A23}
\definecolor{nuDanger}{HTML}{A8202A}
\definecolor{nuWarning}{HTML}{8C5A0E}

\RequirePackage{amsmath}
\RequirePackage{fontspec}
\RequirePackage[warnings-off={mathtools-colon,mathtools-overbracket}]{unicode-math}
\defaultfontfeatures{Ligatures=TeX}


\IfFontExistsTF{FiraMath-Regular.otf}
  {\setmathfont{FiraMath-Regular.otf}}
  {\setmathfont{latinmodern-math.otf}}

\defaultfontfeatures[NuSansText]{Path=fonts/,Extension=.otf,Ligatures=TeX,
 UprightFont=*-Regular,ItalicFont=*-Regular,ItalicFeatures={FakeSlant=0.19},
 BoldFont=*-Medium,BoldItalicFont=*-Medium,BoldItalicFeatures={FakeSlant=0.19},
 FontFace={mb}{n}{*-Medium},FontFace={mb}{it}{*-Medium},
 FontFace={eb}{n}{*-Medium},FontFace={eb}{it}{*-Medium}}
\setmainfont{NuSansText}
\setsansfont{NuSansText}
\newfontfamily\nu@dsemi{NuSansText}[UprightFont=*-Medium,LetterSpace=-3]
\newfontfamily\nu@dsemiflat{NuSansText}[UprightFont=*-Medium,Numbers=Tabular]
\newfontfamily\nu@dmed{NuSansText}[UprightFont=*-Medium,LetterSpace=-2]
\newfontfamily\nu@dlight{NuSansText}[UprightFont=*-Regular]

% --- Korean translation support (xelatex + kotex) ---
% 라틴 글자는 원문 서체(NuSansText)를 그대로 두고 한글만 나눔고딕으로 조판한다.
\RequirePackage{kotex}
\setmainhangulfont{NanumGothic}[BoldFont={NanumGothic Bold},AutoFakeSlant=0.167,
  FontFace={mb}{n}{NanumGothic Bold},FontFace={mb}{it}{NanumGothic Bold},
  FontFace={eb}{n}{NanumGothic ExtraBold},FontFace={eb}{it}{NanumGothic ExtraBold}]
\setsanshangulfont{NanumGothic}[BoldFont={NanumGothic Bold},AutoFakeSlant=0.167,
  FontFace={mb}{n}{NanumGothic Bold},FontFace={mb}{it}{NanumGothic Bold},
  FontFace={eb}{n}{NanumGothic ExtraBold},FontFace={eb}{it}{NanumGothic ExtraBold}]
\setmonohangulfont{NanumGothicCoding}[AutoFakeSlant=0.167]
\newhangulfontfamily\nu@hgbold{NanumGothic Bold}
\newhangulfontfamily\nu@hgregular{NanumGothic}
\let\nu@dsemi@latin\nu@dsemi   \renewcommand\nu@dsemi{\nu@dsemi@latin\nu@hgbold}
\let\nu@dsemiflat@latin\nu@dsemiflat \renewcommand\nu@dsemiflat{\nu@dsemiflat@latin\nu@hgbold}
\let\nu@dmed@latin\nu@dmed     \renewcommand\nu@dmed{\nu@dmed@latin\nu@hgbold}
\let\nu@dlight@latin\nu@dlight \renewcommand\nu@dlight{\nu@dlight@latin\nu@hgregular}
% --- end Korean support ---

\IfFontExistsTF{FiraMono-Regular.otf}
  {\setmonofont{FiraMono}[Extension=.otf, UprightFont=*-Regular,
     BoldFont=*-Medium, Scale=MatchLowercase]}
  {\IfFontExistsTF{DejaVuSansMono.ttf}
    {\setmonofont{DejaVuSansMono}[Extension=.ttf, UprightFont=*,
       BoldFont=*-Bold, ItalicFont=*-Oblique, BoldItalicFont=*-BoldOblique,
       Scale=MatchLowercase]}{}}

\renewcommand\familydefault{\rmdefault}
\newcommand\nu@medium{\fontseries{mb}\selectfont}
\newcommand\textmedium[1]{{\nu@medium #1}}
\newcommand\textheavy[1]{{\fontseries{eb}\selectfont #1}}

\renewcommand\normalsize{%
  \@setfontsize\normalsize{10}{14}%
  \abovedisplayskip 9\p@ \@plus2\p@ \@minus4\p@
  \abovedisplayshortskip \z@ \@plus3\p@
  \belowdisplayshortskip 5\p@ \@plus3\p@ \@minus3\p@
  \belowdisplayskip \abovedisplayskip
  \let\@listi\@listI}
\normalsize
\renewcommand\small{\@setfontsize\small{9}{12.5}}
\renewcommand\footnotesize{\@setfontsize\footnotesize{8}{11}}
\renewcommand\scriptsize{\@setfontsize\scriptsize{7}{9}}
\renewcommand\tiny{\@setfontsize\tiny{6}{7.5}}
\renewcommand\large{\@setfontsize\large{12}{16}}
\renewcommand\Large{\@setfontsize\Large{14}{18}}
\renewcommand\LARGE{\@setfontsize\LARGE{18}{22}}
\renewcommand\huge{\@setfontsize\huge{24}{26}}

\AtBeginDocument{\color{nuGrey1000}}

\ifnu@letter
  \RequirePackage[letterpaper, textwidth=6.1in, top=1in, bottom=1.15in,
    headheight=16pt, headsep=0.3in, footskip=0.48in, hcentering]{geometry}
\else
  \RequirePackage[a4paper, textwidth=152mm, top=26mm, bottom=30mm,
    headheight=16pt, headsep=7.5mm, footskip=12mm, hcentering]{geometry}
\fi
\setlength\parindent{0pt}
\setlength\parskip{6pt plus 1pt minus 1pt}
\setlength\emergencystretch{1.5em}
\RequirePackage[final]{microtype}
\widowpenalty=10000 \clubpenalty=10000

\RequirePackage{graphicx}
\RequirePackage{tikz}
\RequirePackage{etoolbox}
\IfFileExists{nubank-diagrams.sty}{\RequirePackage{nubank-diagrams}}{}

\def\nu@logofile{logos/nu-container-purple}
\def\nu@markfile{logos/nu-logo-purple}
\newcommand\logo[1]{\def\nu@logofile{#1}}

\newcommand\nu@drawcontainer[1]{%
  \tikz\node[fill=nuPurple, text=white, minimum size=#1, inner sep=0pt,
    rounded corners=0.125*#1, font=\nu@dsemiflat\fontsize{0.42\dimexpr#1}{0.42\dimexpr#1}\selectfont]{nu};}
\newcommand\nulogo[1][11mm]{%
  \IfFileExists{\nu@logofile.png}
    {\includegraphics[height=#1]{\nu@logofile}}
    {\nu@drawcontainer{#1}}}
\newcommand\numark[1][7pt]{%
  \IfFileExists{\nu@markfile.png}
    {\raisebox{-0.05\height}{\includegraphics[height=#1]{\nu@markfile}}}
    {{\nu@dsemiflat\color{nuPurple}nu}}}

\newcommand\nu@square[2][nuPurple]{%
  \tikz[baseline=0pt]\fill[#1, rounded corners=0.125*#2] (0,0.06em) rectangle ++(#2,#2);}

\newcommand\nu@classlabel{\csname nu@n@\nu@classkey\endcsname}
\newcommand\classification[1]{\renewcommand\nu@classlabel{#1}}
\def\nu@k@public{public}\def\nu@k@internal{internal}
\def\nu@k@confidential{confidential}\def\nu@k@restricted{restricted}
\newcommand\nu@pill{%
  \ifnu@showclass
    \ifx\nu@classkey\nu@k@restricted
      \def\nu@pillbg{nuUV}\def\nu@pillfg{white}%
    \else\ifx\nu@classkey\nu@k@confidential
      \def\nu@pillbg{nuPurple100}\def\nu@pillfg{nuPurple}%
    \else
      \def\nu@pillbg{nuSand}\def\nu@pillfg{nuGrey900}%
    \fi\fi
    \tikz[baseline=(p.base)]\node[fill=\nu@pillbg, text=\nu@pillfg,
      rounded corners=4.5pt, inner xsep=6pt, inner ysep=2.4pt,
      minimum height=10pt, font=\nu@medium\fontsize{7}{8}\selectfont](p)
      {\strut\nu@classlabel};%
  \fi}

\def\nu@subtitle{}       \newcommand\subtitle[1]{\def\nu@subtitle{#1}}
\def\nu@reporttype{\nu@n@report}\newcommand\reporttype[1]{\def\nu@reporttype{#1}}
\def\nu@team{}           \newcommand\team[1]{\def\nu@team{#1}}
\def\nu@short{\@title}   \newcommand\shorttitle[1]{\def\nu@short{#1}}
\def\nu@affils{}         \newcommand\affiliations[1]{\def\nu@affils{#1}}
\def\nu@authornote{}     \newcommand\authornote[1]{\def\nu@authornote{#1}}
\def\nu@footer{}         \newcommand\titlefooter[1]{\def\nu@footer{#1}}
\long\def\nu@abstract{}  \long\def\abstract#1{\long\def\nu@abstract{#1}}
\let\endabstract\relax
\date{\nu@today}

\def\nu@authorlist{}
\newcommand\authors[2][]{%
  \g@addto@macro\nu@authorlist{\nu@authortier{#1}{#2}}}
\newcommand\nu@authortier[2]{%
  \par\addvspace{3pt}%
  {\raggedright\small
   \if\relax\detokenize{#1}\relax\else
     {\nu@medium\color{nuPurple}#1}\enspace
   \fi
   #2\par}}
\newcommand\affil[1]{\textsuperscript{\color{nuPurple}#1}}
\newcommand\core{\kern0.5pt\raisebox{0.62em}{\nu@square{0.32em}}}

\def\nu@metalist{}
\newcommand\metadata[2]{\g@addto@macro\nu@metalist{\nu@metarow{#1}{#2}}}
\newlength\nu@metalabelwidth \setlength\nu@metalabelwidth{30mm}
\newcommand\nu@metarow[2]{%
  \noindent\parbox[t]{\nu@metalabelwidth}{\raggedright\leavevmode\bfseries\color{nuPurple}#1}%
  \parbox[t]{\dimexpr\linewidth-\nu@metalabelwidth\relax}{\raggedright\leavevmode #2}\par}

\newcommand\nulink[2][]{%
  \href{https://#2}{\nu@medium
    \if\relax\detokenize{#1}\relax\nolinkurl{#2}\else #1\fi}}
\newcommand\nusub[1]{{\color{nuGrey700}#1}}   %

\RequirePackage[most]{tcolorbox}
\tcbset{nu/.style={enhanced, frame hidden, boxrule=0pt, arc=6pt,
  left=12pt, right=12pt, top=10pt, bottom=10pt,
  before skip=12pt, after skip=12pt, fontupper=\normalsize,
  parbox=false, before upper={\setlength\parskip{5pt}}}}

\newcommand\nu@boxtitle[2]{%
  \if\relax\detokenize{#1}\relax\else
    {\nu@dmed\fontsize{11.5}{13}\selectfont\color{#2}#1\par}\vspace{6pt}%
  \fi}
\newtcolorbox{nukey}[1][Key findings]{nu, colback=nuPurple100,
  before upper={\setlength\parskip{5pt}\nu@boxtitle{#1}{nuPurple}}}
\newtcolorbox{nunote}[1][]{nu, colback=nuSand,
  before upper={\setlength\parskip{5pt}\nu@boxtitle{#1}{nuPurple}}}
\newtcolorbox{nustatement}[1][]{nu, colback=nuPurple, coltext=white,
  left=16pt, right=16pt, top=14pt, bottom=14pt,
  fontupper=\nu@dmed\fontsize{15}{18.5}\selectfont,
  before upper={\setlength\parskip{6pt}\hypersetup{allcolors=white}%
    \if\relax\detokenize{#1}\relax\else
      {\normalfont\nu@medium\fontsize{8.5}{10}\selectfont\color{nuPurple100}#1\par}\vspace{6pt}%
    \fi}}

\tcbuselibrary{listings}
\lstdefinestyle{nubank}{basicstyle=\ttfamily\footnotesize, columns=fullflexible,
  aboveskip=0pt, belowskip=0pt,
  keepspaces=true, breaklines=true, showstringspaces=false,
  keywordstyle=\color{nuPurple}\bfseries, commentstyle=\color{nuGrey700},
  stringstyle=\color{nuPurple700}, numberstyle=\tiny\color{nuGrey500}}
\newtcblisting{nucode}[1][]{nu, colback=nuGrey100, listing only,
  left=10pt, right=10pt, top=6pt, bottom=6pt,
  listing options={style=nubank, #1}}

\RequirePackage{titlesec}
\newcommand\nu@numbox[1]{%
  \tikz[baseline={([yshift=-6.1pt]b.center)}]\node[fill=nuPurple, text=white,
    rounded corners=2.6pt, minimum width=20.5pt, minimum height=20.5pt, inner sep=0pt,
    font=\nu@dsemiflat\fontsize{11}{11}\selectfont](b){#1};}
\titleformat{\section}[hang]
  {\nu@dsemi\fontsize{19}{20}\selectfont\color{nuPurple}\raggedright}
  {\nu@numbox{\thesection}}{10pt}{}
\titleformat{name=\section,numberless}[hang]
  {\nu@dsemi\fontsize{19}{20}\selectfont\color{nuPurple}\raggedright}{}{0pt}{}
\titlespacing*{\section}{0pt}{28pt plus 4pt minus 2pt}{12pt plus 2pt}

\titleformat{\subsection}[hang]
  {\nu@dmed\fontsize{13}{16}\selectfont\color{nuUV}\raggedright}
  {\color{nuPurple}\thesubsection}{9pt}{}
\titlespacing*{\subsection}{0pt}{18pt plus 3pt minus 2pt}{6pt plus 1pt}

\titleformat{\subsubsection}[hang]
  {\bfseries\normalsize\color{nuUV}\raggedright}
  {\color{nuPurple}\thesubsubsection}{7pt}{}
\titlespacing*{\subsubsection}{0pt}{12pt plus 2pt minus 1pt}{3pt}

\titleformat{\paragraph}[runin]{\bfseries\color{nuUV}}{}{0pt}{}
\titlespacing*{\paragraph}{0pt}{8pt plus 2pt minus 1pt}{0.7em}

\RequirePackage{titletoc}
\setcounter{tocdepth}{2}
\titlecontents{section}[0pt]
  {\addvspace{9pt}\nu@dmed\fontsize{11}{14}\selectfont\color{nuUV}}
  {\makebox[20pt][l]{\color{nuPurple}\thecontentslabel}}{}
  {\hfill\color{nuPurple}\contentspage}
\titlecontents{subsection}[20pt]
  {\addvspace{1.5pt}\small\color{nuGrey900}}
  {\makebox[26pt][l]{\color{nuGrey700}\thecontentslabel}}{}
  {\enspace{\color{nuGrey300}\titlerule*[5pt]{.}}\enspace\color{nuGrey700}\contentspage}

\RequirePackage{enumitem}
\setlist{itemsep=2pt, topsep=3pt, parsep=0pt, partopsep=0pt}
\setlist[itemize]{leftmargin=15pt}
\setlist[itemize,1]{label={\nu@square{0.36em}}}
\setlist[itemize,2]{label={\nu@square[nuPurple300]{0.32em}}}
\setlist[itemize,3]{label={\textcolor{nuGrey500}{–}}}
\setlist[enumerate]{leftmargin=18pt}
\setlist[enumerate,1]{label={\bfseries\color{nuPurple}\arabic*}}
\setlist[enumerate,2]{label={\color{nuPurple}\alph*}}
\setlist[description]{font=\bfseries\color{nuUV}, leftmargin=0pt}

\RequirePackage{booktabs}
\RequirePackage{array}
\RequirePackage{tabularx}
\RequirePackage{multirow}
\setlength\aboverulesep{0pt}
\setlength\belowrulesep{0pt}
\setlength\heavyrulewidth{0.9pt}
\setlength\lightrulewidth{0.4pt}
\setlength\cmidrulewidth{0.4pt}
\setlength\tabcolsep{7pt}
\renewcommand\arraystretch{1.5}
\let\nu@toprule\toprule \let\nu@midrule\midrule
\let\nu@bottomrule\bottomrule \let\nu@cmidrule\cmidrule
\renewcommand\toprule{\arrayrulecolor{nuPurple}\nu@toprule}
\renewcommand\bottomrule{\arrayrulecolor{nuPurple}\nu@bottomrule}
\renewcommand\midrule{\arrayrulecolor{nuGrey300}\nu@midrule}
\renewcommand\cmidrule{\arrayrulecolor{nuGrey300}\nu@cmidrule}
\AtBeginEnvironment{tabular}{\small}
\AtBeginEnvironment{tabularx}{\small}
\newcommand\tabularnums{\addfontfeatures{Numbers=Tabular}}

\newcommand\nuzebra[1][2]{\rowcolors{#1}{nuSand}{white}}    %
\newcommand\ours{\rowcolor{nuPurple100}}                      %
\newcommand\best[1]{\leavevmode{\bfseries\color{nuPurple}#1}} %
\newcommand\second[1]{\underline{#1}}                          %
\newcommand\thead[1]{\leavevmode{\bfseries\color{nuUV}#1}}    %
\newcommand\grouprow[2]{\multicolumn{#1}{@{\hspace{\tabcolsep}}l}%
  {\cellcolor{white}\nu@medium\color{nuPurple}#2}}
\newcommand\up{\textcolor{nuGrey700}{\,↑}}
\newcommand\down{\textcolor{nuGrey700}{\,↓}}
\newcommand\yes{\textcolor{nuSuccess}{✓}}
\newcommand\no{\textcolor{nuDanger}{✗}}

\RequirePackage{caption}
\RequirePackage{subcaption}
\DeclareCaptionLabelSeparator{nuspace}{\hspace{0.6em}}
\DeclareCaptionFont{nupurple}{\color{nuPurple}}
\DeclareCaptionFont{nutext}{\color{nuGrey900}}
\captionsetup{font={small,nutext}, labelfont={bf,nupurple}, labelsep=nuspace,
  justification=raggedright, singlelinecheck=false, skip=7pt}
\captionsetup[sub]{font={small,nutext}, labelfont={bf,nupurple}, labelformat=parens, labelsep=space}
\setlength\textfloatsep{16pt plus 3pt minus 3pt}
\setlength\floatsep{14pt plus 3pt minus 3pt}
\setlength\intextsep{14pt plus 3pt minus 3pt}

\RequirePackage{pgfplots}
\pgfplotsset{compat=1.17}
\pgfplotscreateplotcyclelist{nubank}{%
  {nuPurple, line width=1.6pt, mark=*, mark size=1.6pt},
  {nuGrey600, line width=1.1pt, mark=square*, mark size=1.4pt},
  {nuBlue, line width=1.1pt, mark=triangle*, mark size=1.8pt},
  {nuTeal, line width=1.1pt, mark=diamond*, mark size=1.8pt},
  {nuRoseGold, line width=1.1pt, mark=pentagon*, mark size=1.6pt},
  {nuPurple300, line width=1.1pt, mark=o, mark size=1.6pt}}
\pgfplotsset{nubank/.style={
  cycle list name=nubank,
  axis lines=left, axis line style={nuGrey300, line width=0.6pt},
  tick style={nuGrey300, line width=0.6pt}, tick align=outside,
  major tick length=3pt, grid=major, major grid style={nuGrey200, line width=0.4pt},
  ticklabel style={font=\footnotesize\addfontfeatures{Numbers=Tabular}, color=nuGrey700},
  label style={font=\small, color=nuGrey900},
  title style={font=\nu@dmed\fontsize{10.5}{12}\selectfont, color=nuUV},
  legend style={draw=none, fill=none, font=\footnotesize, text=nuGrey900},
  legend cell align=left, every axis plot/.append style={line join=round},
  scaled ticks=false, enlargelimits=0.04}}
\pgfplotsset{nubar/.style={nubank, ybar, grid=none, ymajorgrids=true,
  bar width=10pt, area legend, every axis plot/.append style={draw=none}}}

\renewcommand\footnoterule{{\color{nuGrey300}\kern-3pt\hrule width 24mm height 0.5pt\kern 2.5pt}}
\renewcommand\@makefntext[1]{\parindent\z@\leftskip 10pt\hskip-10pt%
  \makebox[10pt][l]{\color{nuPurple}\@thefnmark}\color{nuGrey900}#1}
\renewcommand\thefootnote{\arabic{footnote}}

\RequirePackage{fancyhdr}
\renewcommand\headrulewidth{0pt}
\renewcommand\footrulewidth{0pt}
\fancypagestyle{nubank}{%
  \fancyhf{}%
  \fancyhead[L]{\numark\hspace{8pt}{\footnotesize\color{nuGrey700}\let\\\space\nu@short}}%
  \fancyhead[R]{\nu@pill}%
  \fancyfoot[R]{{\nu@dsemiflat\fontsize{9}{9}\selectfont\color{nuPurple}\thepage}}%
  \fancyfoot[L]{{\footnotesize\color{nuGrey700}\nu@reporttype\enspace·\enspace\@date}}}
\fancypagestyle{nutitle}{%
  \fancyhf{}%
  \fancyfoot[L]{{\footnotesize\color{nuGrey700}\nu@footer}}%
  \fancyfoot[R]{{\nu@dsemiflat\fontsize{9}{9}\selectfont\color{nuPurple}\thepage}}}
\fancypagestyle{plain}{\pagestyle{nubank}}
\pagestyle{nubank}

\renewcommand\maketitle{%
  \thispagestyle{nutitle}%
  \begingroup
  \setlength\parskip{0pt}%
  \noindent\nulogo\par
  \vspace{17mm}%
  {\raggedright\nu@dsemi\fontsize{32}{30}\selectfont\color{nuPurple}\@title\par}%
  \ifx\nu@subtitle\@empty\else
    \vspace{10pt}%
    {\raggedright\nu@dlight\fontsize{16}{19}\selectfont\color{nuUV}\nu@subtitle\par}%
  \fi
  \vspace{10mm}%
  \ifx\nu@team\@empty\else
    {\nu@dmed\fontsize{12.5}{15}\selectfont\color{nuUV}\nu@team\par}\vspace{3pt}%
  \fi
  \nu@authorlist
  \ifx\nu@affils\@empty\else
    \par\vspace{6pt}{\raggedright\footnotesize\color{nuGrey700}\nu@affils\par}%
  \fi
  \ifx\nu@authornote\@empty\else
    \par\vspace{3pt}{\raggedright\footnotesize\color{nuGrey700}\nu@authornote\par}%
  \fi
  \ifx\nu@metalist\@empty\else
    \vspace{8mm}%
    \begin{tcolorbox}[nu, colback=nuSand, left=14pt, right=14pt, top=11pt,
        bottom=11pt, before skip=0pt, after skip=0pt,
        before upper={\setlength\parskip{4pt}\small}]
      \nu@metalist
    \end{tcolorbox}%
  \fi
  \ifx\nu@abstract\@empty\else
    \vspace{8mm}%
    {\nu@dmed\fontsize{12.5}{15}\selectfont\color{nuPurple}\nu@n@abstract\par}%
    \vspace{6pt}%
    \setlength\parskip{6pt plus 1pt}%
    \nu@abstract\par
  \fi
  \endgroup
  \ifnu@toc\clearpage\tableofcontents\clearpage\fi
}

\RequirePackage[round,authoryear,sort]{natbib}
\setlength\bibsep{3.5pt}
\renewcommand\bibfont{\small}
\renewcommand\bibsection{\section*{\refname}\addcontentsline{toc}{section}{\refname}}

\RequirePackage{hyperref}
\hypersetup{colorlinks=true, linkcolor=nuPurple, citecolor=nuPurple,
  urlcolor=nuPurple, filecolor=nuPurple, pdfcreator={nubank-report.cls},
  bookmarksnumbered=true, linktoc=page}
\urlstyle{same}
\RequirePackage[capitalise,nameinlink,noabbrev]{cleveref}
\crefformat{section}{#2§#1#3}
\crefformat{subsection}{#2§#1#3}
\crefformat{subsubsection}{#2§#1#3}
\crefrangeformat{section}{#3§#1#4–#5#2#6}
\crefmultiformat{section}{#2§#1#3}{ and~#2§#1#3}{, #2§#1#3}{ and~#2§#1#3}

\AtBeginDocument{%
  \renewcommand\contentsname{\nu@n@contents}%
  \renewcommand\figurename{\nu@n@figure}%
  \renewcommand\tablename{\nu@n@table}%
  \renewcommand\refname{\nu@n@refs}%
  \renewcommand\appendixname{\nu@n@appendix}%
  \crefname{figure}{\nu@n@figure}{\nu@n@figures}\Crefname{figure}{\nu@n@figure}{\nu@n@figures}%
  \crefname{table}{\nu@n@table}{\nu@n@tables}\Crefname{table}{\nu@n@table}{\nu@n@tables}%
  \crefname{equation}{\nu@n@equation}{\nu@n@equation}\Crefname{equation}{\nu@n@equation}{\nu@n@equation}%
  \crefname{appendix}{\nu@n@appendix}{\nu@n@appendix}\Crefname{appendix}{\nu@n@appendix}{\nu@n@appendix}%
  \Crefformat{section}{#2§#1#3}\Crefformat{subsection}{#2§#1#3}%
  \Crefformat{appendix}{#2\nu@n@appendix~#1#3}%
  \crefformat{appendix}{#2\nu@n@appendix~#1#3}%
  \hypersetup{pdftitle={\nu@short}}%
}
\pdfstringdefDisableCommands{\def\\{ }\def\core{}\def\affil#1{}}

\g@addto@macro\appendix{\clearpage}

\endinput
