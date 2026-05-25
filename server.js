const express = require('express')
const multer = require('multer')
const cors = require('cors')
const fs = require('fs-extra')
const path = require('path')
const mysql = require('mysql2')

const app = express()

// MYSQL
const db = mysql.createConnection({

    host: 'localhost',

    user: 'root',

    password: '',

    database: 'perfume_store'

})

db.connect((error) => {

    if (error) {

        console.log(
            'Erro ao conectar no MySQL:',
            error
        )

    } else {

        console.log(
            'MySQL conectado 🚀'
        )

    }

})

// MIDDLEWARES
app.use(cors())

app.use(express.json())

app.use(express.urlencoded({
    extended: true
}))

// CSS / JS / IMAGENS
app.use(
    express.static('public')
)

// PASTA DE UPLOADS
app.use(
    '/uploads',
    express.static('uploads')
)

// PASTAS AUTOMÁTICAS
const uploadsFolder = path.join(
    __dirname,
    'uploads'
)

const databaseFolder = path.join(
    __dirname,
    'database'
)

const databaseFile = path.join(
    databaseFolder,
    'uploads.json'
)

if (!fs.existsSync(uploadsFolder)) {

    fs.mkdirSync(uploadsFolder)

}

if (!fs.existsSync(databaseFolder)) {

    fs.mkdirSync(databaseFolder)

}

if (!fs.existsSync(databaseFile)) {

    fs.writeJsonSync(
        databaseFile,
        []
    )

}

// MULTER
const storage =
multer.diskStorage({

    destination:
    (req, file, cb) => {

        cb(null, uploadsFolder)

    },

    filename:
    (req, file, cb) => {

        const uniqueName =

            Date.now() +
            '-' +
            file.originalname
            .replace(/\s/g, '')

        cb(
            null,
            uniqueName
        )

    }

})

const fileFilter =
(req, file, cb) => {

    const allowedTypes = [

        'image/png',
        'image/jpeg',
        'image/jpg'

    ]

    if (
        allowedTypes.includes(
            file.mimetype
        )
    ) {

        cb(null, true)

    } else {

        cb(
            new Error(
                'Tipo de arquivo não permitido!'
            )
        )

    }

}

const upload = multer({

    storage,

    limits: {

        fileSize:
        5 * 1024 * 1024

    },

    fileFilter

})

// ROTAS HTML
app.get('/', (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            'views',
            'index.html'
        )
    )

})

app.get('/catalogo', (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            'views',
            'catalogo.html'
        )
    )

})

app.get('/descontos', (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            'views',
            'descontos.html'
        )
    )

})

// UPLOAD RECICLAGEM
app.post(

    '/upload-reciclagem',

    upload.single('imagem'),

    async (req, res) => {

        try {

            if (!req.file) {

                return res
                .status(400)
                .json({

                    erro:
                    'Nenhuma imagem enviada'

                })

            }

            const {

                perfume,
                descricao,
                quantidade

            } = req.body

            // CONVERTER PRA NÚMERO
            const quantidadeNumero =
            Number(quantidade)

            // DESCONTO
            // 1 embalagem = 5%
            // máximo = 50%

            const descontoFinal =
            Math.min(
                quantidadeNumero * 5,
                50
            )

            // LER JSON
            const uploads =
            await fs.readJson(
                databaseFile
            )

            // NOVO ITEM
            const novoItem = {

                id: Date.now(),

                perfume,

                descricao,

                quantidade:
                quantidadeNumero,

                imagem:
                '/uploads/' +
                req.file.filename,

                desconto:
                `${descontoFinal}% OFF`

            }

            // ADICIONAR
            uploads.push(novoItem)

            // SALVAR
            await fs.writeJson(

                databaseFile,

                uploads,

                {
                    spaces: 2
                }

            )

            // RESPOSTA
            res.status(200).json({

                sucesso: true,

                mensagem:
                'Embalagem enviada com sucesso!',

                item: novoItem

            })

        } catch (error) {

            res.status(500).json({

                erro: error.message

            })

        }

    }

)

// LISTAR RECICLAGEM
app.get(
    '/reciclagem',
    async (req, res) => {

    try {

        const uploads =
        await fs.readJson(
            databaseFile
        )

        res.status(200).json(
            uploads
        )

    } catch (error) {

        res.status(500).json({

            erro: error.message

        })

    }

})

// DOWNLOAD
app.get(
    '/download/:file',
    (req, res) => {

    const fileName =
    req.params.file

    const filePath =
    path.join(
        uploadsFolder,
        fileName
    )

    if (
        !fs.existsSync(filePath)
    ) {

        return res
        .status(404)
        .json({

            erro:
            'Arquivo não encontrado'

        })

    }

    res.download(filePath)

})

// ERROS MULTER
app.use(
    (error, req, res, next) => {

    if (
        error instanceof
        multer.MulterError
    ) {

        if (
            error.code ===
            'LIMIT_FILE_SIZE'
        ) {

            return res
            .status(400)
            .json({

                erro:
                'Arquivo muito grande! Máximo 5MB.'

            })

        }

    }

    res.status(400).json({

        erro:
        error.message

    })

})

// SERVIDOR
const PORT = 4000

app.listen(PORT, () => {

    console.log(`

==================================

Servidor rodando 🚀

http://localhost:${PORT}

==================================

    `)

})