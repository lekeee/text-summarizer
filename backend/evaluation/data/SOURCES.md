# Evaluation data

The data set contains twenty Serbian texts in Latin script, taken from three kinds of sources.

Texts 01 to 06 are excerpts from Serbian Wikipedia articles, converted to Latin script. Each excerpt contains the introduction and the first sections of the article, up to about 1500 words. Tables, lists, formulas, quotations and incomplete paragraphs were removed.

Texts 07 to 10 are newspaper articles published in 2026, after the training cutoff of the language model used in the evaluation. Headings, photo captions, links to related articles and advertisements were removed. The body of each article was kept unchanged.

Texts 11 to 20 are less structured texts published in 2025 and 2026, also after the training cutoff: personal columns, opinion pieces, a press-release style report, interview-based articles and a list article. They were chosen because they repeat themselves, mix topics and do not put the most important information first. Headings, photo captions, links to related articles, advertisements and reader comments were removed. In text 11 the short subheadings name the object described in the following paragraph, so each one was kept as the first sentence of that paragraph. The body of each text was otherwise kept unchanged.

| File | Source | Published | Words |
|---|---|---|---|
| `01-fotosinteza.txt` | [Фотосинтеза](https://sr.wikipedia.org/wiki/Фотосинтеза), Wikipedia | | 1483 |
| `02-prvi-srpski-ustanak.txt` | [Први српски устанак](https://sr.wikipedia.org/wiki/Први_српски_устанак), Wikipedia | | 1529 |
| `03-mihajlo-pupin.txt` | [Михајло Пупин](https://sr.wikipedia.org/wiki/Михајло_Пупин), Wikipedia | | 1220 |
| `04-dunav.txt` | [Дунав](https://sr.wikipedia.org/wiki/Дунав), Wikipedia | | 1342 |
| `05-internet.txt` | [Интернет](https://sr.wikipedia.org/wiki/Интернет), Wikipedia | | 1565 |
| `06-medonosna-pcela.txt` | [Медоносна пчела](https://sr.wikipedia.org/wiki/Медоносна_пчела), Wikipedia | | 1659 |
| `07-sarkamen.txt` | [Otkrivanje tajne Šarkamena](https://vreme.com/mozaik/otkrivanje-tajne-sarkamena/), Vreme | 16 Sep 2026 | 924 |
| `08-neandertalci.txt` | [Neandertalci u Srbiji](https://vreme.com/mozaik/neandertalci-u-srbiji/), Vreme | 8 Jul 2026 | 843 |
| `09-granica-zagrevanja.txt` | [Svet će prekoračiti granicu zagrevanja od 1,5 stepen brže nego što se pretpostavljalo](https://n1info.rs/zeleni-kutak/ambiociozni-cilj-uskoro-postaje-istorija-svet-ce-prekoraciti-granicu-zagrevanja-od-15-stepen-brze-nego-sto-se-pretpostavljalo/), N1 (Klima 101) | 15 May 2026 | 1550 |
| `10-zivotna-sredina.txt` | [Srbija na evropskom začelju po očuvanju životne sredine](https://vreme.com/drustvo/klimatske-promene-srbija/), Vreme (Klima 101) | 16 Jul 2026 | 1073 |
| `11-kutija.txt` | [Imate li kutiju?](https://www.021.rs/info/misljenja-i-intervjui/411191/imate-li-kutiju), 021.rs, column | 30 May 2025 | 1481 |
| `12-nikola-pasic.txt` | [I mrtvi Nikola Pašić deli srpske istoričare](https://www.danas.rs/dijalog/licni-stavovi/i-mrtvi-nikola-pasic-deli-srpske-istoricare/), Danas, opinion | 8 Dec 2026 | 890 |
| `13-putevi-srbije.txt` | [Inženjer saobraćaja o saopštenju Puteva Srbije: Krivi su vozači?](https://www.danas.rs/dijalog/licni-stavovi/inzenjer-saobracaja-o-saopstenju-puteva-srbije-krivi-su-vozaci/), Danas, opinion | 9 Dec 2026 | 609 |
| `14-mladi-gudaci.txt` | [Od školskih proba do punog Kolarca](https://vreme.com/kultura/od-skolskih-proba-do-punog-kolarca-mladi-gudaci-iz-cuprije-zasvirali-uz-podrsku-represent-systema/), Vreme, sponsored report | 9 Dec 2026 | 519 |
| `15-stevo-zigon.txt` | [Sto godina od rođenja Steve Žigona](https://vreme.com/kultura/stevo-zigon-sto-godina-rodjenja-glumac-pozoriste/), Vreme | 8 Dec 2026 | 503 |
| `16-nauka-u-medijima.txt` | [Koliko nauka zanima građane i zašto nema dovoljno prostora u medijima?](https://n1info.rs/magazin/scitech/koliko-nauka-zanima-gradjane-nauka-u-medijima/), N1 | 15 Mar 2026 | 891 |
| `17-medicina-starenja.txt` | [Kako ostati zdrav do smrti](https://vreme.com/svet/kako-ostati-zdrav-do-smrti/), Vreme (DW) | 28 Jun 2025 | 827 |
| `18-detinjstvo-devedesetih.txt` | [Odrastanje devedesetih](https://n1info.rs/magazin/lifestyle/odrastanje-devedesetih-aktivnosti-koje-su-nekada-bile-normalne-a-danas-zvuce-opasno/), N1, list article | 20 May 2026 | 560 |
| `19-ozelenjavanje.txt` | [Kome još treba zelenilo?](https://www.021.rs/info/misljenja-i-intervjui/452265/kome-jos-treba-zelenilo), 021.rs, column | 15 Aug 2026 | 788 |
| `20-svetsko-prvenstvo.txt` | [Svetsko, a ko da je naše](https://www.021.rs/info/misljenja-i-intervjui/445692/svetsko-a-ko-da-je-nase), 021.rs, column | 9 Jun 2026 | 1367 |

Wikipedia content is available under the [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license. Newspaper articles and columns remain the property of their publishers and authors and are used only for research purposes. All texts were retrieved in December 2026.

The `references` folder contains reference summaries of about 25% to 30% of the original length, used for the automatic evaluation.
