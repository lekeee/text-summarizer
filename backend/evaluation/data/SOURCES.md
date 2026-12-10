# Evaluation data

The data set contains ten Serbian texts in Latin script, taken from two kinds of sources.

Texts 01 to 06 are excerpts from Serbian Wikipedia articles, converted to Latin script. Each excerpt contains the introduction and the first sections of the article, up to about 1500 words. Tables, lists, formulas, quotations and incomplete paragraphs were removed.

Texts 07 to 10 are newspaper articles published in 2026, after the training cutoff of the language model used in the evaluation. Headings, photo captions, links to related articles and advertisements were removed. The body of each article was kept unchanged.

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

Wikipedia content is available under the [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license. Newspaper articles remain the property of their publishers and are used only for research purposes. All texts were retrieved in December 2026.

The `references` folder contains reference summaries of about 30% of the original length, used for the automatic evaluation.
