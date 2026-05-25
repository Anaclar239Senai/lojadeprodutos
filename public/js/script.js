const form =
document.getElementById(
    'form-reciclagem'
);

if(form){

    form.addEventListener(
        'submit',
        async (e) => {

        e.preventDefault();

        const formData =
        new FormData(form);

        const response =
        await fetch(
            '/upload-reciclagem',
            {
                method:'POST',
                body:formData
            }
        );

        const data =
        await response.json();

        if(response.ok){

            alert(
                'Embalagem enviada com sucesso!'
            );

            form.reset();

            document.getElementById(
                'preview'
            ).style.display = 'none';

            carregarReciclagem();

        }else{

            alert(data.erro);

        }

    });

}

const imagemInput =
document.getElementById('imagem');

if(imagemInput){

    imagemInput.addEventListener(
        'change',
        (e)=>{

        const file =
        e.target.files[0];

        if(file){

            const reader =
            new FileReader();

            reader.onload =
            function(event){

                const preview =
                document.getElementById(
                    'preview'
                );

                preview.src =
                event.target.result;

                preview.style.display =
                'block';

            }

            reader.readAsDataURL(file);

        }

    });

}

async function carregarReciclagem(){

    const response =
    await fetch('/reciclagem');

    const dados =
    await response.json();

    const lista =
    document.getElementById(
        'lista-reciclagem'
    );

    if(!lista) return;

    lista.innerHTML = '';

    dados.forEach(item => {

        lista.innerHTML += `

        <div class="product-card">

            <img
                src="${item.imagem}"
                class="product-image"
            >

            <div class="product-info">

                <span class="product-category">
                    RECICLAGEM
                </span>

                <h3 class="product-name">
                    ${item.perfume}
                </h3>

                <p class="product-description">
                    ${item.descricao}
                </p>

                <p>
                    Quantidade:
                    ${item.quantidade}
                </p>

                <div class="product-price">
                    ${item.desconto}
                </div>

            </div>

        </div>

        `;

    });

}

carregarReciclagem();