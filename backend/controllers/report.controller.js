const db = require('../config/db');

/**
 * Récupérer les statistiques complètes pour la page Rapports Admin
 * Inclut: ventes, top produits, ventes par jour, performance pharmaciens, état du stock
 */
exports.getReportStats = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        // Définir la période (par défaut: mois courant)
        const start = startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
        const end = endDate || new Date().toISOString().split('T')[0];

        // 1. Statistiques globales des ventes
        const [salesSummary] = await db.execute(`
            SELECT 
                COALESCE(SUM(total_amount), 0) as totalRevenue,
                COUNT(*) as totalTransactions,
                COALESCE(AVG(total_amount), 0) as averageBasket
            FROM sales
            WHERE DATE(sale_date) BETWEEN ? AND ?
        `, [start, end]);

        // 2. Top 5 produits vendus
        const [topProducts] = await db.execute(`
            SELECT 
                m.name,
                SUM(si.quantity) as quantity,
                SUM(si.total_price) as revenue
            FROM sale_items si
            JOIN medicines m ON si.medicine_id = m.id
            JOIN sales s ON si.sale_id = s.id
            WHERE DATE(s.sale_date) BETWEEN ? AND ?
            GROUP BY m.id, m.name
            ORDER BY quantity DESC
            LIMIT 5
        `, [start, end]);

        // 3. Ventes par jour (5 derniers jours)
        const [dailySales] = await db.execute(`
            SELECT 
                DATE(sale_date) as date,
                COALESCE(SUM(total_amount), 0) as amount,
                COUNT(*) as transactions
            FROM sales
            WHERE DATE(sale_date) BETWEEN DATE_SUB(?, INTERVAL 5 DAY) AND ?
            GROUP BY DATE(sale_date)
            ORDER BY date DESC
            LIMIT 5
        `, [end, end]);

        // 4. Performance par pharmacien
        const [byPharmacist] = await db.execute(`
            SELECT 
                u.name,
                COALESCE(SUM(s.total_amount), 0) as sales,
                COUNT(s.id) as transactions
            FROM users u
            LEFT JOIN sales s ON u.id = s.user_id AND DATE(s.sale_date) BETWEEN ? AND ?
            WHERE u.role = 'pharmacien'
            GROUP BY u.id, u.name
            ORDER BY sales DESC
        `, [start, end]);

        // 5. État du stock
        const [stockStats] = await db.execute(`
            SELECT 
                COUNT(*) as totalProducts,
                SUM(CASE WHEN stock <= 10 AND stock > 0 THEN 1 ELSE 0 END) as lowStock,
                SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) as outOfStock,
                SUM(CASE WHEN expiry_date IS NOT NULL AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND expiry_date >= CURDATE() THEN 1 ELSE 0 END) as expiringIn30Days,
                COALESCE(SUM(stock * price), 0) as totalValue
            FROM medicines
        `);

        // 6. Nombre total de produits vendus dans la période
        const [totalSold] = await db.execute(`
            SELECT COALESCE(SUM(si.quantity), 0) as total
            FROM sale_items si
            JOIN sales s ON si.sale_id = s.id
            WHERE DATE(s.sale_date) BETWEEN ? AND ?
        `, [start, end]);

        res.json({
            salesData: {
                totalRevenue: parseFloat(salesSummary[0].totalRevenue) || 0,
                totalTransactions: salesSummary[0].totalTransactions || 0,
                averageBasket: Math.round(parseFloat(salesSummary[0].averageBasket)) || 0,
                totalProductsSold: totalSold[0].total || 0,
                topProducts: topProducts.map(p => ({
                    name: p.name,
                    quantity: parseInt(p.quantity) || 0,
                    revenue: parseFloat(p.revenue) || 0
                })),
                dailySales: dailySales.map(d => ({
                    date: d.date,
                    amount: parseFloat(d.amount) || 0,
                    transactions: d.transactions || 0
                })),
                byPharmacist: byPharmacist.map(p => ({
                    name: p.name,
                    sales: parseFloat(p.sales) || 0,
                    transactions: p.transactions || 0
                }))
            },
            stockData: {
                totalProducts: stockStats[0].totalProducts || 0,
                lowStock: parseInt(stockStats[0].lowStock) || 0,
                outOfStock: parseInt(stockStats[0].outOfStock) || 0,
                expiringIn30Days: parseInt(stockStats[0].expiringIn30Days) || 0,
                totalValue: parseFloat(stockStats[0].totalValue) || 0
            },
            period: { start, end }
        });

    } catch (error) {
        console.error('Erreur rapport stats:', error);
        res.status(500).json({
            message: 'Erreur lors de la récupération des statistiques',
            error: error.message
        });
    }
};

/**
 * Export Excel des rapports
 */
exports.exportExcel = async (req, res) => {
    const ExcelJS = require('exceljs');

    try {
        const { startDate, endDate } = req.query;
        const start = startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
        const end = endDate || new Date().toISOString().split('T')[0];

        // Récupérer les données
        const [sales] = await db.execute(`
            SELECT 
                s.invoice_number,
                s.sale_date,
                s.client_name,
                s.total_amount,
                u.name as pharmacist_name
            FROM sales s
            JOIN users u ON s.user_id = u.id
            WHERE DATE(s.sale_date) BETWEEN ? AND ?
            ORDER BY s.sale_date DESC
        `, [start, end]);

        const [topProducts] = await db.execute(`
            SELECT 
                m.name,
                SUM(si.quantity) as quantity,
                SUM(si.total_price) as revenue
            FROM sale_items si
            JOIN medicines m ON si.medicine_id = m.id
            JOIN sales s ON si.sale_id = s.id
            WHERE DATE(s.sale_date) BETWEEN ? AND ?
            GROUP BY m.id, m.name
            ORDER BY quantity DESC
            LIMIT 10
        `, [start, end]);

        const [stockData] = await db.execute(`
            SELECT name, code, stock, price, expiry_date
            FROM medicines
            ORDER BY stock ASC
            LIMIT 50
        `);

        // Créer le workbook
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Pharmacie App';
        workbook.created = new Date();

        // Feuille Ventes
        const salesSheet = workbook.addWorksheet('Ventes');
        salesSheet.columns = [
            { header: 'N° Facture', key: 'invoice', width: 20 },
            { header: 'Date', key: 'date', width: 15 },
            { header: 'Client', key: 'client', width: 25 },
            { header: 'Pharmacien', key: 'pharmacist', width: 25 },
            { header: 'Montant (Ar)', key: 'amount', width: 15 }
        ];
        salesSheet.getRow(1).font = { bold: true };
        sales.forEach(sale => {
            salesSheet.addRow({
                invoice: sale.invoice_number,
                date: new Date(sale.sale_date).toLocaleDateString('fr-FR'),
                client: sale.client_name,
                pharmacist: sale.pharmacist_name,
                amount: parseFloat(sale.total_amount)
            });
        });

        // Feuille Top Produits
        const productsSheet = workbook.addWorksheet('Top Produits');
        productsSheet.columns = [
            { header: 'Produit', key: 'name', width: 30 },
            { header: 'Quantité Vendue', key: 'quantity', width: 18 },
            { header: 'Chiffre d\'Affaires (Ar)', key: 'revenue', width: 22 }
        ];
        productsSheet.getRow(1).font = { bold: true };
        topProducts.forEach(product => {
            productsSheet.addRow({
                name: product.name,
                quantity: parseInt(product.quantity),
                revenue: parseFloat(product.revenue)
            });
        });

        // Feuille Stock
        const stockSheet = workbook.addWorksheet('État du Stock');
        stockSheet.columns = [
            { header: 'Code', key: 'code', width: 15 },
            { header: 'Nom', key: 'name', width: 30 },
            { header: 'Stock', key: 'stock', width: 10 },
            { header: 'Prix (Ar)', key: 'price', width: 15 },
            { header: 'Date Expiration', key: 'expiry', width: 18 }
        ];
        stockSheet.getRow(1).font = { bold: true };
        stockData.forEach(item => {
            stockSheet.addRow({
                code: item.code,
                name: item.name,
                stock: item.stock,
                price: parseFloat(item.price),
                expiry: item.expiry_date ? new Date(item.expiry_date).toLocaleDateString('fr-FR') : 'N/A'
            });
        });

        // Envoyer le fichier
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=rapport_pharmacie_${start}_${end}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error('Erreur export Excel:', error);
        res.status(500).json({ message: 'Erreur lors de l\'export Excel', error: error.message });
    }
};

/**
 * Export PDF des rapports - Design professionnel
 */
exports.exportPDF = async (req, res) => {
    const PDFDocument = require('pdfkit');

    try {
        console.log('Début export PDF');
        const { startDate, endDate } = req.query;
        const start = startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
        const end = endDate || new Date().toISOString().split('T')[0];

        // Récupérer les statistiques
        const [salesSummary] = await db.execute(`
            SELECT 
                COALESCE(SUM(total_amount), 0) as totalRevenue,
                COUNT(*) as totalTransactions,
                COALESCE(AVG(total_amount), 0) as averageBasket
            FROM sales
            WHERE DATE(sale_date) BETWEEN ? AND ?
        `, [start, end]);

        const [topProducts] = await db.execute(`
            SELECT 
                m.name,
                SUM(si.quantity) as quantity,
                SUM(si.total_price) as revenue
            FROM sale_items si
            JOIN medicines m ON si.medicine_id = m.id
            JOIN sales s ON si.sale_id = s.id
            WHERE DATE(s.sale_date) BETWEEN ? AND ?
            GROUP BY m.id, m.name
            ORDER BY quantity DESC
            LIMIT 5
        `, [start, end]);

        const [stockStats] = await db.execute(`
            SELECT 
                COUNT(*) as totalProducts,
                SUM(CASE WHEN stock <= 10 AND stock > 0 THEN 1 ELSE 0 END) as lowStock,
                SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) as outOfStock,
                SUM(CASE WHEN expiry_date IS NOT NULL AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as expiringIn30Days,
                COALESCE(SUM(stock * price), 0) as totalValue
            FROM medicines
        `);

        const [byPharmacist] = await db.execute(`
            SELECT 
                u.name,
                COALESCE(SUM(s.total_amount), 0) as sales,
                COUNT(s.id) as transactions
            FROM users u
            LEFT JOIN sales s ON u.id = s.user_id AND DATE(s.sale_date) BETWEEN ? AND ?
            WHERE u.role = 'pharmacien'
            GROUP BY u.id, u.name
            ORDER BY sales DESC
            LIMIT 5
        `, [start, end]);

        console.log('Données récupérées pour PDF');

        // Créer le PDF en mémoire
        const doc = new PDFDocument({ margin: 50, size: 'A4', bufferPages: true });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            const pdfData = Buffer.concat(buffers);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=rapport_pharmacie_${start}_${end}.pdf`);
            res.setHeader('Content-Length', pdfData.length);
            res.send(pdfData);
            console.log('PDF généré avec succès');
        });

        // Error handling for doc stream
        doc.on('error', (err) => {
            console.error('Erreur stream PDF:', err);
            if (!res.headersSent) {
                res.status(500).json({ message: 'Erreur génération PDF', error: err.message });
            }
        });

        // Formater les montants avec des espaces insécables
        const formatMoney = (val) => {
            return Math.round(parseFloat(val || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        };

        // Couleurs
        const primaryColor = '#0d9488'; // Teal
        const darkColor = '#1f2937';
        const grayColor = '#6b7280';
        const lightGray = '#f3f4f6';

        // ============ EN-TÊTE ============
        // Bande colorée en haut
        doc.rect(0, 0, doc.page.width, 100).fill(primaryColor);

        // Titre principal
        doc.fillColor('white')
            .fontSize(28)
            .font('Helvetica-Bold')
            .text('RAPPORT PHARMACIE', 50, 30, { align: 'center' });

        // Sous-titre avec période
        doc.fontSize(12)
            .font('Helvetica')
            .text(`Période du ${new Date(start).toLocaleDateString('fr-FR')} au ${new Date(end).toLocaleDateString('fr-FR')}`, 50, 65, { align: 'center' });

        doc.moveDown(4);
        let yPos = 130;

        // ============ CARTES STATISTIQUES ============
        doc.fillColor(darkColor);

        const cardWidth = 120;
        const cardHeight = 60;
        const startX = 50;
        const spacing = 10;

        // Fonction pour dessiner une carte stat
        const drawStatCard = (x, y, label, value, color) => {
            doc.rect(x, y, cardWidth, cardHeight).fill(lightGray);
            doc.rect(x, y, 4, cardHeight).fill(color);
            doc.fillColor(grayColor).fontSize(9).font('Helvetica').text(label, x + 12, y + 10, { width: cardWidth - 20 });
            const safeValue = value !== undefined && value !== null ? value.toString() : '0';
            doc.fillColor(darkColor).fontSize(14).font('Helvetica-Bold').text(safeValue, x + 12, y + 28, { width: cardWidth - 20 });
        };

        const totalRev = salesSummary[0]?.totalRevenue || 0;
        const totalTx = salesSummary[0]?.totalTransactions || 0;
        const avgBasket = salesSummary[0]?.averageBasket || 0;
        const totalProds = stockStats[0]?.totalProducts || 0;

        drawStatCard(startX, yPos, 'Chiffre d\'Affaires', `${formatMoney(totalRev)} Ar`, '#3b82f6');
        drawStatCard(startX + cardWidth + spacing, yPos, 'Transactions', `${totalTx}`, '#10b981');
        drawStatCard(startX + (cardWidth + spacing) * 2, yPos, 'Panier Moyen', `${formatMoney(avgBasket)} Ar`, '#8b5cf6');
        drawStatCard(startX + (cardWidth + spacing) * 3, yPos, 'Produits', `${totalProds}`, '#f59e0b');

        yPos += cardHeight + 30;

        // ============ TOP 5 PRODUITS ============
        doc.fillColor(primaryColor).fontSize(14).font('Helvetica-Bold').text('Top 5 Produits Vendus', 50, yPos);
        yPos += 25;

        // En-tête du tableau
        doc.rect(50, yPos, 500, 22).fill(primaryColor);
        doc.fillColor('white').fontSize(10).font('Helvetica-Bold');
        doc.text('#', 60, yPos + 6);
        doc.text('Produit', 90, yPos + 6);
        doc.text('Quantité', 350, yPos + 6);
        doc.text('Revenu', 450, yPos + 6);
        yPos += 22;

        // Lignes du tableau
        if (topProducts && topProducts.length > 0) {
            topProducts.forEach((product, index) => {
                const safeName = (product.name || 'Inconnu').substring(0, 40);
                const safeQty = (product.quantity || 0).toString();
                const safeRev = formatMoney(product.revenue);

                const bgColor = index % 2 === 0 ? '#ffffff' : lightGray;
                doc.rect(50, yPos, 500, 20).fill(bgColor);
                doc.fillColor(darkColor).fontSize(10).font('Helvetica');
                doc.text(`${index + 1}`, 60, yPos + 5);
                doc.text(safeName, 90, yPos + 5);
                doc.text(safeQty, 350, yPos + 5);
                doc.text(`${safeRev} Ar`, 440, yPos + 5);
                yPos += 20;
            });
        } else {
            doc.rect(50, yPos, 500, 20).fill(lightGray);
            doc.fillColor(grayColor).fontSize(10).text('Aucune vente sur cette période', 60, yPos + 5);
            yPos += 20;
        }

        yPos += 25;

        // ============ PERFORMANCE PHARMACIENS ============
        doc.fillColor(primaryColor).fontSize(14).font('Helvetica-Bold').text('Performance par Pharmacien', 50, yPos);
        yPos += 25;

        // En-tête du tableau
        doc.rect(50, yPos, 500, 22).fill(primaryColor);
        doc.fillColor('white').fontSize(10).font('Helvetica-Bold');
        doc.text('Pharmacien', 60, yPos + 6);
        doc.text('Ventes', 350, yPos + 6);
        doc.text('Montant', 450, yPos + 6);
        yPos += 22;

        // Lignes
        if (byPharmacist && byPharmacist.length > 0) {
            byPharmacist.forEach((pharmacist, index) => {
                const safeName = pharmacist.name || 'Inconnu';
                const safeTx = (pharmacist.transactions || 0).toString();
                const safeSales = formatMoney(pharmacist.sales);

                const bgColor = index % 2 === 0 ? '#ffffff' : lightGray;
                doc.rect(50, yPos, 500, 20).fill(bgColor);
                doc.fillColor(darkColor).fontSize(10).font('Helvetica');
                doc.text(safeName, 60, yPos + 5);
                doc.text(safeTx, 350, yPos + 5);
                doc.text(`${safeSales} Ar`, 440, yPos + 5);
                yPos += 20;
            });
        } else {
            doc.rect(50, yPos, 500, 20).fill(lightGray);
            doc.fillColor(grayColor).fontSize(10).text('Aucun pharmacien', 60, yPos + 5);
            yPos += 20;
        }

        yPos += 25;

        // ============ ÉTAT DU STOCK ============
        doc.fillColor(primaryColor).fontSize(14).font('Helvetica-Bold').text('État du Stock', 50, yPos);
        yPos += 25;

        // Cartes pour le stock
        const stockCardWidth = 115;
        const totalP = stockStats[0]?.totalProducts || 0;
        const lowS = stockStats[0]?.lowStock || 0;
        const outS = stockStats[0]?.outOfStock || 0;
        const expS = stockStats[0]?.expiringIn30Days || 0;
        const totalVal = stockStats[0]?.totalValue || 0;

        const drawStockCard = (x, y, label, value, color) => {
            const safeVal = (value || 0).toString();
            doc.rect(x, y, stockCardWidth, 50).fill(color);
            doc.fillColor('white').fontSize(9).font('Helvetica').text(label, x + 10, y + 10, { width: stockCardWidth - 20 });
            doc.fontSize(18).font('Helvetica-Bold').text(safeVal, x + 10, y + 25, { width: stockCardWidth - 20 });
        };

        drawStockCard(50, yPos, 'Total Produits', totalP, '#3b82f6');
        drawStockCard(50 + stockCardWidth + 10, yPos, 'Stock Faible', lowS, '#f59e0b');
        drawStockCard(50 + (stockCardWidth + 10) * 2, yPos, 'Rupture', outS, '#ef4444');
        drawStockCard(50 + (stockCardWidth + 10) * 3, yPos, 'Expire < 30j', expS, '#f97316');

        yPos += 70;

        // Valeur totale du stock
        doc.rect(50, yPos, 500, 35).fill(lightGray);
        doc.fillColor(grayColor).fontSize(10).font('Helvetica').text('Valeur Totale du Stock', 60, yPos + 8);
        doc.fillColor(darkColor).fontSize(16).font('Helvetica-Bold').text(`${formatMoney(totalVal)} Ar`, 60, yPos + 20);

        // ============ PIED DE PAGE ============
        doc.fillColor(grayColor)
            .fontSize(9)
            .font('Helvetica')
            .text(
                `Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')} | Pharmacie Management System`,
                50,
                doc.page.height - 50,
                { align: 'center', width: doc.page.width - 100 }
            );

        doc.end();

    } catch (error) {
        console.error('Erreur export PDF:', error);
        if (!res.headersSent) {
            res.status(500).json({ message: 'Erreur lors de l\'export PDF', error: error.message });
        }
    }
};
