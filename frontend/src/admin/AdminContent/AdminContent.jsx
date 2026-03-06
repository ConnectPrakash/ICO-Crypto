import React, { useState } from 'react'

function AdminContent() {
    const [contents,setContents] = useState([]);


  return (
    <div>
       <h2>Content Management</h2>
       <table>
          <thead>
             <tr>
                <th>Page</th>
                <th>Section</th>
                <th>Title</th>
                <th>Status</th>
                <th>Action</th>
             </tr>
          </thead>
          <tbody>
             {
               contents.map((item) => (
                <tr key={item._id}>
                    <td>{item.page}</td>
                    <td>{item.section}</td>
                    <td>{item.title}</td>
                    <td>{item.isActive ? "Active":"Disabled"}</td>

                    <td>
                        <button>Edit</button>
                        <button>Delete</button>
                    </td>
                </tr>

               ))
             }
          </tbody>
       </table>
    </div>
  )
}

export default AdminContent
